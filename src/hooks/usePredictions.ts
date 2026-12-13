import { useEffect, useState } from 'react';
import { loadPredictions, type Prediction } from '@/lib/predictions';
export function usePredictions() {
 const [items,setItems]=useState<Prediction[]>([]); const [loading,setLoading]=useState(true);const [error,setError]=useState('');
 useEffect(()=>{let active=true;loadPredictions().then(data=>{if(active)setItems(data)}).catch(e=>{if(active)setError(e.message)}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
 return {items,loading,error};
}
