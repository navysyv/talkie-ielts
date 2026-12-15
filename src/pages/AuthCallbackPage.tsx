import {useEffect,useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {supabase} from '@/integrations/supabase/client';
import {takeAuthRedirect} from '@/lib/authRedirect';
export default function AuthCallbackPage(){const navigate=useNavigate();const [waiting,setWaiting]=useState(true);useEffect(()=>{let active=true;const finish=()=>{if(active)navigate(takeAuthRedirect(),{replace:true})};const {data}=supabase.auth.onAuthStateChange((_event,session)=>{if(session)finish()});supabase.auth.getSession().then(({data})=>{if(data.session)finish();else if(active)setWaiting(false)});return()=>{active=false;data.subscription.unsubscribe()}},[navigate]);return <main className="max-w-md mx-auto p-6 text-center"><p className="text-muted-foreground">{waiting?'Completing sign in…':'Sign in has not completed. Please try again.'}</p>{!waiting&&<Link to="/auth" className="text-primary underline">Back to sign in</Link>}</main>}
