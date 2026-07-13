import CheckIcon from '../icons/CheckIcon';

export default function StepIndicator({ steps = [], currentStep = 1 }) {
  return (
    <div className="flex items-center justify-center gap-4 overflow-x-auto sm:gap-8">
      {steps.map((step, index) => {
        const stepNum = index + 1;
        const isActive = stepNum === currentStep;
        const isCompleted = stepNum < currentStep;

        return (
          <div key={step.id} className="flex items-center gap-3">
            <div className={`flex flex-col ${isActive || isCompleted ? 'opacity-100' : 'opacity-40'}`}>
              <span
                className={`mb-1 text-ui font-bold uppercase ${
                  isActive ? 'text-brand-goldDark' : 'text-brand-dark/65'
                }`}
              >
                Paso 0{stepNum}
              </span>
              <span className={`flex items-center gap-1.5 font-serif text-sm ${isActive ? 'text-brand-dark' : 'text-brand-dark/60'}`}>
                {isCompleted && <CheckIcon className="h-3 w-3 text-brand-gold" />}
                {step.titulo}
              </span>
            </div>

            {index < steps.length - 1 && <div className="ml-2 h-px w-8 bg-brand-border" />}
          </div>
        );
      })}
    </div>
  );
}
