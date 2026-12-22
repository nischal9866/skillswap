import { DAYS_OF_WEEK, TIME_SLOTS } from '../../constants';

export default function AvailabilityGrid({ value = [], onChange }) {
  const selectedKeys = new Set(value.map((item) => `${item.day}-${item.slot}`));

  function toggleSlot(day, slot) {
    const key = `${day}-${slot}`;
    if (selectedKeys.has(key)) {
      onChange(value.filter((item) => !(item.day === day && item.slot === slot)));
    } else {
      onChange([...value, { day, slot }]);
    }
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200">
      <table className="w-full text-left text-xs">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-3 py-2 font-semibold">Time Slot</th>
            {DAYS_OF_WEEK.map((day) => (
              <th key={day} className="px-2 py-2 text-center font-semibold">
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white">
          {TIME_SLOTS.map((slot) => (
            <tr key={slot}>
              <td className="px-3 py-2 font-medium text-slate-700">{slot}</td>
              {DAYS_OF_WEEK.map((day) => {
                const active = selectedKeys.has(`${day}-${slot}`);
                return (
                  <td key={day} className="px-1.5 py-1.5 text-center">
                    <button
                      type="button"
                      onClick={() => toggleSlot(day, slot)}
                      aria-pressed={active}
                      aria-label={`${day} ${slot}`}
                      className={`h-7 w-full rounded-md border text-xs font-medium transition-colors ${
                        active
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-indigo-300 hover:bg-indigo-50'
                      }`}
                    >
                      {active ? 'Free' : '—'}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
