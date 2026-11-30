import React, { useEffect, useState } from 'react';
import { useApnaHaq } from '../context/ApnaHaqContext';

export function ActionModals() {
  const {
    copy,
    paymentModal,
    closePaymentModal,
    addPaymentOrAdvance,
    navigate,
    agreementModalOpen,
    setAgreementModalOpen,
    agreement,
    createDraftAgreement,
    updateAgreement,
    isAuthenticated,
    authUser,
    role,
    shareModalOpen,
    setShareModalOpen,
    showToast,
    confirmedEarnedToDate,
    stillOwed,
    paymentsReceived,
    advancesReceived,
  } = useApnaHaq();

  const [amountInput, setAmountInput] = useState('1000');
  const [noteInput, setNoteInput] = useState('');

  const [wageInput, setWageInput] = useState(String(agreement.dailyWage));
  const [daysInput, setDaysInput] = useState(String(agreement.agreedDays));
  const [scheduleInput, setScheduleInput] = useState(agreement.paymentSchedule);
  const [conditionsInput, setConditionsInput] = useState(agreement.conditions);
  const [titleInput, setTitleInput] = useState(agreement.title);
  const [counterpartyIdInput, setCounterpartyIdInput] = useState('');

  useEffect(() => {
    if (paymentModal.open) {
      setAmountInput(paymentModal.type === 'advance' ? '500' : '1000');
      setNoteInput('');
    }
  }, [paymentModal.open, paymentModal.type]);

  useEffect(() => {
    if (agreementModalOpen) {
      setWageInput(String(agreement.dailyWage || 800));
      setDaysInput(String(agreement.agreedDays || 10));
      setScheduleInput(agreement.paymentSchedule === 'Not set' ? 'At end of work' : agreement.paymentSchedule);
      setConditionsInput(agreement.conditions);
      setTitleInput(agreement.title === 'No Active Agreement' ? 'Site Work Agreement' : agreement.title);
    }
  }, [agreementModalOpen, agreement]);

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amountInput);
    if (!Number.isFinite(numeric) || numeric <= 0) return;
    addPaymentOrAdvance(paymentModal.type, Math.round(numeric), noteInput);
    closePaymentModal();
  };

  const isCreatingCloudAgreement = isAuthenticated && !agreement.uuid;

  const handleAgreementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const wage = Math.max(100, Math.round(Number(wageInput) || agreement.dailyWage || 800));
    const days = Math.max(1, Math.round(Number(daysInput) || agreement.agreedDays || 10));

    if (isCreatingCloudAgreement) {
      if (!authUser || !counterpartyIdInput.trim()) {
        showToast('Counterparty User ID is required.');
        return;
      }
      const workerId = role === 'worker' ? authUser.id : counterpartyIdInput.trim();
      const employerId = role === 'employer' ? authUser.id : counterpartyIdInput.trim();
      try {
        await createDraftAgreement({
          workerId,
          employerId,
          title: titleInput.trim() || 'Work Agreement',
          dailyWage: wage,
          employerReportedWage: wage,
          agreedDays: days,
          paymentSchedule: scheduleInput.trim() || 'At end of work',
          conditions: conditionsInput.trim() || '',
        });
        setCounterpartyIdInput('');
        setAgreementModalOpen(false);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to create agreement.');
      }
      return;
    }

    updateAgreement({
      dailyWage: wage,
      employerReportedWage: wage,
      agreedDays: days,
      paymentSchedule: scheduleInput.trim() || agreement.paymentSchedule,
      conditions: conditionsInput.trim() || agreement.conditions,
    });
    setAgreementModalOpen(false);
  };

  const shareSummaryText = `Apna Haq Mutual Record (${agreement.id})
Parties: ${agreement.workerName} & ${agreement.employerName}
Daily Wage: ₹${agreement.dailyWage}/day • Agreed Days: ${agreement.agreedDays}
Earned to Date (Verified): ₹${confirmedEarnedToDate.toLocaleString('en-IN')}
Received: ₹${paymentsReceived.toLocaleString('en-IN')} • Advances: ₹${advancesReceived.toLocaleString('en-IN')}
Still Owed: ₹${stillOwed.toLocaleString('en-IN')}`;

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareSummaryText);
      showToast('Record summary copied to clipboard.');
    } catch {
      showToast('Record summary ready to share.');
    }
    setShareModalOpen(false);
  };

  return (
    <>
      {/* Payment / Advance Modal */}
      {paymentModal.open && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="payment-modal-title"
        >
          <div className="w-full max-w-[400px] bg-light-surface-container-lowest rounded-t-[24px] sm:rounded-[20px] p-6 flex flex-col gap-5 shadow-2xl border border-light-outline-variant/40">
            <div className="flex items-center justify-between">
              <h2
                id="payment-modal-title"
                className="font-headline text-[18px] font-semibold text-light-on-surface"
              >
                {paymentModal.type === 'payment' ? copy.recordPayment : copy.recordAdvance}
              </h2>
              <button
                type="button"
                onClick={closePaymentModal}
                aria-label="Close"
                className="w-10 h-10 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface hover:bg-light-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <form onSubmit={handlePaymentSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="pay-amount"
                  className="font-label text-[12px] font-bold text-light-on-surface-variant uppercase tracking-wider"
                >
                  {copy.amountRupees}
                </label>
                <input
                  id="pay-amount"
                  type="number"
                  min={1}
                  step={50}
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-4 py-3 font-headline text-[20px] font-bold text-light-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
                  required
                />
                <div className="flex items-center gap-2 pt-1">
                  {[500, 1000, 2000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAmountInput(String(preset))}
                      className="px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 font-label text-[12px] font-bold text-light-on-surface hover:bg-light-surface-container cursor-pointer tabular-nums"
                    >
                      ₹{preset.toLocaleString('en-IN')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="pay-note"
                  className="font-label text-[12px] font-bold text-light-on-surface-variant uppercase tracking-wider"
                >
                  {copy.paidByNoteOptional}
                </label>
                <input
                  id="pay-note"
                  type="text"
                  placeholder="Suresh Contractors (Cash / UPI)"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-[14px] text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-bold hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  {paymentModal.type === 'payment' ? copy.savePayment : copy.saveAdvance}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closePaymentModal();
                    navigate('voice');
                  }}
                  className="w-full min-h-[44px] rounded-full bg-accent-container text-on-accent-container font-label text-[14px] font-bold inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    mic
                  </span>
                  <span>{copy.speakInstead}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create / Update Agreement Modal */}
      {agreementModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="agreement-modal-title"
        >
          <div className="w-full max-w-[400px] bg-light-surface-container-lowest rounded-t-[24px] sm:rounded-[20px] p-6 flex flex-col gap-5 shadow-2xl border border-light-outline-variant/40">
            <div className="flex items-center justify-between">
              <h2
                id="agreement-modal-title"
                className="font-headline text-[18px] font-semibold text-light-on-surface"
              >
                {isCreatingCloudAgreement ? 'New Work Agreement' : copy.updateAgreementTerms}
              </h2>
              <button
                type="button"
                onClick={() => setAgreementModalOpen(false)}
                aria-label="Close"
                className="w-10 h-10 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface hover:bg-light-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <form onSubmit={handleAgreementSubmit} className="flex flex-col gap-4">
              {isCreatingCloudAgreement && (
                <>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="ag-title"
                      className="font-label text-[12px] font-bold text-light-on-surface-variant"
                    >
                      Agreement Title
                    </label>
                    <input
                      id="ag-title"
                      type="text"
                      required
                      value={titleInput}
                      onChange={(e) => setTitleInput(e.target.value)}
                      className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-[14px] text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="ag-counterparty"
                      className="font-label text-[12px] font-bold text-light-on-surface-variant"
                    >
                      {role === 'worker' ? 'Employer User ID (UUID)' : 'Worker User ID (UUID)'}
                    </label>
                    <input
                      id="ag-counterparty"
                      type="text"
                      required
                      placeholder="Paste counterparty UUID"
                      value={counterpartyIdInput}
                      onChange={(e) => setCounterpartyIdInput(e.target.value)}
                      className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3 py-2.5 font-mono text-[12px] text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                    />
                  </div>
                </>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="ag-wage"
                    className="font-label text-[12px] font-bold text-light-on-surface-variant"
                  >
                    {copy.dailyWageLabel} (₹)
                  </label>
                  <input
                    id="ag-wage"
                    type="number"
                    min={100}
                    step={50}
                    value={wageInput}
                    onChange={(e) => setWageInput(e.target.value)}
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3 py-2.5 font-headline text-[16px] font-bold text-light-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="ag-days"
                    className="font-label text-[12px] font-bold text-light-on-surface-variant"
                  >
                    {copy.agreedDaysLabel}
                  </label>
                  <input
                    id="ag-days"
                    type="number"
                    min={1}
                    max={90}
                    value={daysInput}
                    onChange={(e) => setDaysInput(e.target.value)}
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3 py-2.5 font-headline text-[16px] font-bold text-light-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="ag-sched"
                  className="font-label text-[12px] font-bold text-light-on-surface-variant"
                >
                  {copy.paymentScheduleLabel}
                </label>
                <input
                  id="ag-sched"
                  type="text"
                  value={scheduleInput}
                  onChange={(e) => setScheduleInput(e.target.value)}
                  className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-[14px] text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="ag-cond"
                  className="font-label text-[12px] font-bold text-light-on-surface-variant"
                >
                  {copy.conditionsLabel}
                </label>
                <textarea
                  id="ag-cond"
                  rows={2}
                  value={conditionsInput}
                  onChange={(e) => setConditionsInput(e.target.value)}
                  className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-[14px] text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-bold hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                {copy.saveMutualTerms}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Share Record Sheet */}
      {shareModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-modal-title"
        >
          <div className="w-full max-w-[400px] bg-light-surface-container-lowest rounded-t-[24px] sm:rounded-[20px] p-6 flex flex-col gap-4 shadow-2xl border border-light-outline-variant/40">
            <div className="flex items-center justify-between">
              <h2
                id="share-modal-title"
                className="font-headline text-[18px] font-semibold text-light-on-surface"
              >
                {copy.shareMutualRecord}
              </h2>
              <button
                type="button"
                onClick={() => setShareModalOpen(false)}
                aria-label="Close"
                className="w-10 h-10 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface hover:bg-light-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <pre className="p-4 rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 font-mono text-[12px] leading-5 text-light-on-surface whitespace-pre-wrap">
              {shareSummaryText}
            </pre>

            <button
              type="button"
              onClick={handleCopyShare}
              className="w-full min-h-[48px] rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-bold inline-flex items-center justify-center gap-2 hover:bg-light-primary-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                content_copy
              </span>
              <span>{copy.copyRecordSummary}</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
