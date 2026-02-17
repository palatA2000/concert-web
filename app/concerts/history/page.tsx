type HistoryRecord = {
  dateTime: string;
  username: string;
  concertName: string;
  action: "Cancel" | "Reserve";
};

const historyRecords: HistoryRecord[] = [
  {
    dateTime: "12/09/2024 15:00:00",
    username: "Sara John",
    concertName: "The festival Int 2024",
    action: "Cancel",
  },
  {
    dateTime: "12/09/2024 10:39:20",
    username: "Sara John",
    concertName: "The festival Int 2024",
    action: "Reserve",
  },
];

export default function ConcertsHistoryPage() {
  return (
    <div className="overflow-x-auto animate-fade-up">
      <table className="w-full min-w-[560px] border border-slate-400 bg-white text-left text-sm text-slate-800">
        <thead className="bg-slate-200 text-slate-900">
          <tr>
            <th className="border border-slate-400 px-2 py-1 font-semibold">
              Date time
            </th>
            <th className="border border-slate-400 px-2 py-1 font-semibold">
              Username
            </th>
            <th className="border border-slate-400 px-2 py-1 font-semibold">
              Concert name
            </th>
            <th className="border border-slate-400 px-2 py-1 font-semibold">
              Action
            </th>
          </tr>
        </thead>
        <tbody>
          {historyRecords.map((record) => (
            <tr key={`${record.dateTime}-${record.action}`}>
              <td className="border border-slate-400 px-2 py-1">{record.dateTime}</td>
              <td className="border border-slate-400 px-2 py-1">{record.username}</td>
              <td className="border border-slate-400 px-2 py-1">
                {record.concertName}
              </td>
              <td className="border border-slate-400 px-2 py-1">{record.action}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
