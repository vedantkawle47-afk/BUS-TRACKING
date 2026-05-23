import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import type { Student, User } from '../mockData';
import { buildStudentQrPayload } from '../lib/qrPayload';
import { Card, CardHeader } from './ui/Card';
import { Download } from 'lucide-react';

export default function StudentQRRegistry({
  students,
  users,
}: {
  students: Student[];
  users: User[];
}) {
  const [urls, setUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    students.forEach((s) => {
      const u = users.find((x) => x.id === s.userId);
      if (!u) return;
      const payload = buildStudentQrPayload(s.userId, s.rollNumber, u.name);
      QRCode.toDataURL(payload, { width: 140, margin: 1 }).then((url) =>
        setUrls((prev) => ({ ...prev, [s.userId]: url }))
      );
    });
  }, [students, users]);

  return (
    <Card>
      <CardHeader title="All Student QR Codes" subtitle="Print & laminate — one per student ID card" />
      <div className="px-5 pb-5 grid grid-cols-2 sm:grid-cols-3 gap-4">
        {students.map((s) => {
          const u = users.find((x) => x.id === s.userId);
          if (!u) return null;
          return (
            <div key={s.userId} className="text-center p-3 rounded-xl border border-slate-100 bg-slate-50">
              {urls[s.userId] && (
                <a href={urls[s.userId]} download={`qr-${s.rollNumber}.png`} className="block">
                  <img src={urls[s.userId]} alt="" className="mx-auto rounded-lg mb-2" width={120} height={120} />
                  <span className="text-[10px] text-primary font-bold flex items-center justify-center gap-1">
                    <Download className="w-3 h-3" /> Save
                  </span>
                </a>
              )}
              <p className="text-xs font-bold text-slate-800 m-0">{u.name}</p>
              <p className="text-[10px] text-slate-500 m-0">{s.rollNumber}</p>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
