import {Link} from 'react-router-dom';
import {ArrowLeft} from 'lucide-react';
import DecorativeBackground from '@/components/DecorativeBackground';
import {Button} from '@/components/ui/button';
import {DEVELOPMENT_MESSAGE} from '@/lib/sectionAvailability';
export default function SectionDevelopmentPage({section}:{section:'Reading'|'Listening'}){return <div className="min-h-screen relative"><DecorativeBackground/><main className="relative z-10 max-w-2xl mx-auto px-6 py-6"><Button variant="ghost" asChild><Link to="/"><ArrowLeft size={16} className="mr-2"/>Back</Link></Button><h1 className="text-xl font-display font-semibold mt-6">{section}</h1><p className="text-muted-foreground leading-relaxed mt-4">{DEVELOPMENT_MESSAGE}</p></main></div>}
