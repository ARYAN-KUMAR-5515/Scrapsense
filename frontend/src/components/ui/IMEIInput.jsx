import { CheckCircle2, XCircle, Hash } from 'lucide-react';
import { useIMEI } from '../../hooks/useIMEI';

export default function IMEIInput({ value, onChange, disabled }) {
  const { imei, imeiStatus, handleChange } = useIMEI();

  const onInputChange = (e) => {
    handleChange(e.target.value);
    onChange(e.target.value.replace(/\D/g, '').slice(0, 15));
  };

  const borderClass =
    imeiStatus === 'valid'   ? 'input-success' :
    imeiStatus === 'invalid' ? 'input-error'   : '';

  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700">
        IMEI Number
        <span className="ml-1 text-xs text-gray-400 font-normal">(15 digits)</span>
      </label>
      <div className="relative">
        <Hash size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          inputMode="numeric"
          maxLength={15}
          placeholder="Enter 15-digit IMEI"
          value={value}
          onChange={onInputChange}
          disabled={disabled}
          className={`input pl-9 pr-9 font-mono tracking-widest ${borderClass}`}
        />
        {imeiStatus === 'valid' && (
          <CheckCircle2 size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500" />
        )}
        {imeiStatus === 'invalid' && (
          <XCircle size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500" />
        )}
      </div>
      <p className={`text-xs ${
        imeiStatus === 'valid'   ? 'text-green-600' :
        imeiStatus === 'invalid' ? 'text-red-500'   : 'text-gray-400'
      }`}>
        {imeiStatus === 'valid'   ? '✓ Valid IMEI (Luhn checksum passed)' :
         imeiStatus === 'invalid' ? '✗ Invalid checksum — please check the number' :
         `${15 - (value?.length ?? 0)} digits remaining`}
      </p>
    </div>
  );
}
