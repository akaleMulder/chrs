import { useState } from 'react';
import Select from './Select';

export default function SetupWizardModal({ initialFamilyName, initialTarget = 20, onClose, onComplete }) {
  const [familyName, setFamilyName] = useState(initialFamilyName === 'The Mulder Family' ? '' : initialFamilyName);
  const [parentPin, setParentPin] = useState('');
  const [monthlyTarget, setMonthlyTarget] = useState(String(initialTarget));
  const [kids, setKids] = useState([
    { name: '', age: '10', ageGroup: 'kid' },
  ]);
  const [error, setError] = useState('');

  const addKidRow = () => {
    setKids((prev) => [...prev, { name: '', age: '8', ageGroup: 'kid' }]);
  };

  const removeKidRow = (idx) => {
    if (kids.length <= 1) return;
    setKids((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateKidRow = (idx, field, val) => {
    setKids((prev) => prev.map((k, i) => (i === idx ? { ...k, [field]: val } : k)));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = familyName.trim() || 'My Family';
    const cleanPin = parentPin.trim() || '1234';
    if (!/^\d{4}$/.test(cleanPin)) {
      setError('Parent PIN must be exactly 4 digits.');
      return;
    }
    const validKids = kids
      .map((k) => ({
        name: k.name.trim(),
        age: Math.min(18, Math.max(4, parseInt(k.age, 10) || 10)),
        ageGroup: k.ageGroup === 'teen' ? 'teen' : 'kid',
      }))
      .filter((k) => k.name.length > 0);

    if (validKids.length === 0) {
      setError('Please enter at least one child name.');
      return;
    }

    onComplete({
      familyName: cleanName,
      parentPin: cleanPin,
      monthlyTarget: Math.max(1, parseFloat(monthlyTarget) || 20),
      kids: validKids,
    });
  };

  return (
    <div onClick={onClose} className="no-print fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xl font-extrabold text-slate-900">✨ Set Up Your Family</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
        </div>
        <p className="text-xs text-slate-500 mb-5">
          Create a clean $0.00 ledger for your household in 30 seconds. Data is stored locally in this browser.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Family Name</label>
              <input
                type="text"
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
                placeholder="e.g. The Smith Family"
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Parent PIN (4 digits)</label>
              <input
                type="text"
                maxLength={4}
                value={parentPin}
                onChange={(e) => setParentPin(e.target.value.replace(/\D/g, ''))}
                placeholder="1234"
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono-num text-center"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Default Monthly Allowance Target ($ / Kid)</label>
            <input
              type="number"
              step="1"
              min="1"
              value={monthlyTarget}
              onChange={(e) => setMonthlyTarget(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono-num"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700">Children</label>
              <button type="button" onClick={addKidRow} className="text-xs font-bold text-indigo-600 hover:text-indigo-800">
                + Add Another Child
              </button>
            </div>
            <div className="space-y-2">
              {kids.map((k, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={k.name}
                    onChange={(e) => updateKidRow(idx, 'name', e.target.value)}
                    placeholder={`Child ${idx + 1} name`}
                    className="col-span-5 border border-slate-300 rounded-xl px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    min="4"
                    max="18"
                    value={k.age}
                    onChange={(e) => updateKidRow(idx, 'age', e.target.value)}
                    className="col-span-2 border border-slate-300 rounded-xl px-2 py-2 text-sm text-center"
                  />
                  <Select
                    wrapperClassName="col-span-4"
                    className="text-xs font-semibold"
                    value={k.ageGroup}
                    onChange={(e) => updateKidRow(idx, 'ageGroup', e.target.value)}
                  >
                    <option value="kid">Kid Mode</option>
                    <option value="teen">Teen Mode</option>
                  </Select>
                  <button
                    type="button"
                    onClick={() => removeKidRow(idx)}
                    disabled={kids.length <= 1}
                    className="col-span-1 text-slate-400 hover:text-rose-600 font-bold disabled:opacity-30"
                    title="Remove"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          {error && <p className="text-xs font-semibold text-rose-600 bg-rose-50 px-3 py-2 rounded-xl">{error}</p>}

          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm">
              Cancel
            </button>
            <button type="submit" className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm">
              Create Family Ledger
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
