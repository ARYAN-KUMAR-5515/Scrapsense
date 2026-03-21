import { useState, useCallback } from 'react';

const luhn = (imei) => {
  const cleaned = imei.replace(/\D/g, '');
  if (cleaned.length !== 15) return false;
  let sum = 0;
  for (let i = 0; i < 15; i++) {
    let d = parseInt(cleaned[i], 10);
    if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
  }
  return sum % 10 === 0;
};

export const useIMEI = () => {
  const [imei, setImei] = useState('');
  const [imeiStatus, setImeiStatus] = useState('idle'); // 'idle' | 'valid' | 'invalid'

  const handleChange = useCallback((value) => {
    const cleaned = value.replace(/\D/g, '').slice(0, 15);
    setImei(cleaned);
    if (cleaned.length === 0) setImeiStatus('idle');
    else if (cleaned.length === 15) setImeiStatus(luhn(cleaned) ? 'valid' : 'invalid');
    else setImeiStatus('idle');
  }, []);

  return { imei, imeiStatus, handleChange };
};
