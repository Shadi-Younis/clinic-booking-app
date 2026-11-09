import type { Appointment, AppointmentStatus } from '@clinic/core';
import { addDays } from '@clinic/core';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Icon } from '@/components/Icon';
import { useToast } from '@/components/Toasts';
import { useData } from '@/data/DataProvider';
import { AppointmentDrawer } from '@/features/appointments/AppointmentDrawer';
import { NewBookingDialog } from '@/features/booking/NewBookingDialog';
import { useClinicNow, useStaffAppointments } from '@/hooks/useClinic';
import { useI18n } from '@/i18n/I18nProvider';
import { ListView } from '@/views/ListView';
import { SettingsView } from '@/views/SettingsView';
import { TodayView } from '@/views/TodayView';

import { Shell } from './Shell';
import { useHashRoute } from './useHashRoute';

/** Announce bookings that arrive from the patient app while the dashboard is open. */
function useNewBookingToasts(
  appointments: readonly Appointment[] | undefined,
  onNew: (a: Appointment) => void,
) {
  const seen = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!appointments) return;
    if (!seen.current) {
      seen.current = new Set(appointments.map((a) => a.id));
      return;
    }
    for (const a of appointments) {
      if (!seen.current.has(a.id)) {
        seen.current.add(a.id);
        if (a.source === 'app') onNew(a);
      }
    }
  }, [appointments, onNew]);
}

export function App({ onSignOut }: { onSignOut?: () => void }) {
  const { t } = useI18n();
  const { repos } = useData();
  const toast = useToast();
  const now = useClinicNow();
  const [view, navigate] = useHashRoute();
  const [openId, setOpenId] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [booking, setBooking] = useState(false);
  const [busy, setBusy] = useState(false);

  // One live subscription feeds every view: a week back for context, two months ahead.
  const appointments = useStaffAppointments(addDays(now.date, -7), addDays(now.date, 60));
  // Keep the latest translator/toast in a ref so the subscription callback stays stable.
  const announce = useRef<(a: Appointment) => void>(() => undefined);
  announce.current = (a) => {
    toast(t('newFromApp', { name: a.patient.name }), 'bolt');
    setHighlight(a.id);
  };
  const onNew = useCallback((a: Appointment) => announce.current(a), []);
  useNewBookingToasts(appointments, onNew);

  const changeStatus = async (id: string, status: AppointmentStatus) => {
    setBusy(true);
    try {
      await repos.staffAppointments.updateStatus(id, status);
    } catch {
      toast(t('errorGeneric'), 'info');
    } finally {
      setBusy(false);
    }
  };

  const list = appointments ?? [];
  const pendingCount = list.filter((a) => a.status === 'pending' && a.date >= now.date).length;
  const open = list.find((a) => a.id === openId) ?? null;

  return (
    <Shell
      view={view}
      onNavigate={navigate}
      pendingCount={pendingCount}
      onSignOut={onSignOut}
      actions={
        <button className="btn gold sm" onClick={() => setBooking(true)}>
          <Icon name="plus" size={16} />
          {t('newBooking')}
        </button>
      }>
      {view === 'today' ? (
        <TodayView
          appointments={list}
          highlightId={highlight}
          onOpen={setOpenId}
          onDecide={changeStatus}
        />
      ) : null}
      {view === 'visits' ? <ListView appointments={list} onOpen={setOpenId} /> : null}
      {view === 'modules' ? <SettingsView /> : null}
      <AppointmentDrawer
        appointment={open}
        busy={busy}
        onClose={() => setOpenId(null)}
        onStatus={changeStatus}
      />
      <NewBookingDialog
        open={booking}
        onClose={() => setBooking(false)}
        onBooked={(name, id) => {
          toast(t('bookingSaved', { name }));
          setHighlight(id);
        }}
      />
    </Shell>
  );
}
