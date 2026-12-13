import { fmt } from '../utils/qr';

export default function ProfileSwitcher({ familyName, parentPin, members, onSelectMember, onOpenParent, onOpenKidCode, onOpenSetup }) {
  const isDefaultPin = parentPin === '1234';

  return (
    <main className="max-w-5xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 mb-2">{familyName}</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">Who&apos;s using Family Ledger?</h1>
        <p className="text-sm text-slate-600 max-w-xl mx-auto">
          Tap your profile to check chores, grow your Vault savings, or explore the Learning Hub.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {members.map((m) => (
          <button
            key={m.id}
            onClick={() => onSelectMember(m.id)}
            className="group bg-white border border-slate-200 hover:border-emerald-500 rounded-2xl p-6 text-center shadow-sm hover:shadow-md transition flex flex-col items-center"
          >
            <div className={`w-20 h-20 rounded-2xl ${m.ageGroup === 'teen' ? 'bg-slate-900 text-white' : 'bg-amber-50'} flex items-center justify-center text-4xl mb-4 group-hover:scale-105 transition`}>
              {m.avatar}
            </div>
            <div className="font-bold text-lg text-slate-900">{m.name}</div>
            <div className="text-xs text-slate-500 mb-3">
              Age {m.age} · {m.ageGroup === 'teen' ? 'Teen Fintech Mode' : 'Kid Mode'}
            </div>
            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold font-mono-num ${m.ageGroup === 'teen' ? 'bg-slate-900 text-emerald-400' : 'bg-emerald-50 text-emerald-700'}`}>
              {fmt(m.balance)}
            </span>
          </button>
        ))}

        <button onClick={onOpenParent} className="group bg-white border border-slate-200 hover:border-indigo-500 rounded-2xl p-6 text-center shadow-sm hover:shadow-md transition flex flex-col items-center">
          <div className="w-20 h-20 rounded-2xl bg-indigo-50 flex items-center justify-center text-3xl mb-4 group-hover:scale-105 transition">🛡️</div>
          <div className="font-bold text-lg text-slate-900">Parent Hub</div>
          <div className="text-xs text-slate-500 mb-3">Approve Chores &amp; Bank</div>
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
            {isDefaultPin ? 'Default PIN: 1234' : 'PIN Protected'}
          </span>
        </button>

        <button onClick={onOpenKidCode} className="group bg-slate-100 border border-dashed border-slate-300 hover:border-emerald-500 rounded-2xl p-6 text-center transition flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center text-2xl mb-3 shadow-sm">🔑</div>
          <div className="font-bold text-base text-slate-800">Enter Kid Code</div>
          <div className="text-xs text-slate-500 mt-1">4-digit quick login</div>
        </button>
      </div>

      <div className="text-center">
        <button
          onClick={onOpenSetup}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-indigo-400 hover:text-indigo-700 text-xs font-bold text-slate-600 shadow-sm transition"
        >
          ✨ New Family? Set Up Your Own Profiles
        </button>
      </div>
    </main>
  );
}
