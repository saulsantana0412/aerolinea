"use client";

import Button from './Button';
import ArrowLeftIcon from '../icons/ArrowLeftIcon';
import ArrowRightIcon from '../icons/ArrowRightIcon';

export default function StepNav({
  totalSteps,
  currentStep,
  onNext,
  onPrev,
  nextLabel = 'Continuar',
  prevLabel = 'Atrás',
  canNext = true,
  canPrev = true,
  isLoading = false,
}) {
  return (
    <div className="mt-auto flex flex-col gap-3 border-t border-brand-border pt-6 sm:flex-row">
      {currentStep > 1 && (
        <Button
          type="button"
          variant="secondary"
          onClick={onPrev}
          disabled={!canPrev || isLoading}
          className="sm:w-1/3"
        >
          <ArrowLeftIcon className="h-3.5 w-3.5" /> {prevLabel}
        </Button>
      )}

      {currentStep < totalSteps && (
        <Button
          type="button"
          variant="primary"
          onClick={onNext}
          disabled={!canNext}
          isLoading={isLoading}
          loadingText="Procesando..."
          fullWidth
          className="flex-1"
        >
          {nextLabel} <ArrowRightIcon className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  );
}
