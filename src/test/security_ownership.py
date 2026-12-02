"""Live ownership regression tests. Run with a temporary Lovable test-user session.

Requires the running preview, Playwright, and lovable_playwright_defaults.
No credentials are printed or written by these tests.
"""
from pathlib import Path
import unittest
import uuid

from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context


FIXTURES = {
    "listening_attempts": {"test_id": "security-regression", "score": 1, "total": 1},
    "writing_attempts": {"task": 2, "prompt": "Security regression", "essay": "Test response"},
    "daily_streaks": {"practice_date": "2026-12-02"},
    "reading_attempts": {"passage_id": "security-regression", "score": 1, "total": 1},
    "user_skills": {"skill": "security-regression", "score": 6},
    "mock_results": {"overall_band": 6},
    "speaking_attempts": {"part": 1, "question_text": "Security ownership regression", "transcript": "A test response.", "band_score": 6},
}


class OwnershipTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.playwright = await async_playwright().start()
        self.browser = await self.playwright.chromium.launch(headless=True)
        self.context = await signed_in_context(self.browser)
        self.page = await self.context.new_page()
        await self.page.goto("http://localhost:8080/history", wait_until="networkidle")
        self.user_id = await self.page.evaluate("""async () => {
            const {supabase} = await import('/src/integrations/supabase/client.ts');
            const {data, error} = await supabase.auth.getUser();
            if (error || !data.user) throw new Error('Authenticated test user required');
            return data.user.id;
        }""")
        self.guest = await self.browser.new_context()
        self.guest_page = await self.guest.new_page()
        await self.guest_page.goto("http://localhost:8080", wait_until="networkidle")

    async def asyncTearDown(self):
        await self.browser.close()
        await self.playwright.stop()

    async def query(self, page, table, action, row=None, filters=None):
        return await page.evaluate("""async ({table, action, row, filters}) => {
            const {supabase} = await import('/src/integrations/supabase/client.ts');
            let q = action === 'insert' ? supabase.from(table).insert(row).select('id,user_id')
                : supabase.from(table).select('id,user_id');
            for (const [key,value] of Object.entries(filters || {})) q = q.eq(key,value);
            const {data,error} = await q;
            return {data, code: error?.code ?? null};
        }""", {"table": table, "action": action, "row": row, "filters": filters})

    async def check_table(self, table):
        row = {**FIXTURES[table], "session_id": str(uuid.uuid4()), "user_id": self.user_id}
        own = await self.query(self.page, table, "insert", row)
        self.assertIsNone(own["code"], f"Owner insert denied in {table}")
        self.assertEqual(len(own["data"]), 1)
        own_id = own["data"][0]["id"]
        read = await self.query(self.page, table, "select", filters={"id": own_id})
        self.assertEqual(read["data"][0]["user_id"], self.user_id)
        other_id = str(uuid.uuid4())
        forged = await self.query(self.page, table, "insert", {**row, "user_id": other_id})
        self.assertEqual(forged["code"], "42501", f"Foreign ownership accepted in {table}")
        foreign_read = await self.query(self.page, table, "select", filters={"user_id": other_id})
        self.assertEqual(foreign_read["data"], [])
        unowned = await self.query(self.page, table, "insert", {**row, "user_id": None})
        self.assertEqual(unowned["code"], "42501", f"Unowned insert accepted in {table}")
        guest_read = await self.query(self.guest_page, table, "select", filters={"id": own_id})
        self.assertEqual(guest_read["code"], "42501", f"Guest read allowed in {table}")
        guest_write = await self.query(self.guest_page, table, "insert", row)
        self.assertEqual(guest_write["code"], "42501", f"Guest write allowed in {table}")
        if table == "speaking_attempts":
            await self.page.reload(wait_until="networkidle")
            await self.page.get_by_text("Security ownership regression", exact=True).first.click()
            await self.page.get_by_text('"A test response."', exact=True).wait_for()
            screenshots = Path('/tmp/browser/security-ownership')
            screenshots.mkdir(parents=True, exist_ok=True)
            await self.page.screenshot(path=str(screenshots / 'history.png'))


def table_test(table):
    async def test(self):
        await self.check_table(table)
    return test


for table in FIXTURES:
    setattr(OwnershipTests, f"test_{table}_owner_only", table_test(table))

if __name__ == "__main__":
    unittest.main(verbosity=2)