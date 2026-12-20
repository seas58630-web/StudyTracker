import React from 'react';
import { SubjectType } from '../../types';
import { PhysicsAnimation, PhysicsVariant } from './PhysicsAnimation';
import { ChemistryAnimation, ChemistryVariant } from './ChemistryAnimation';
import { BiologyAnimation, BiologyVariant } from './BiologyAnimation';
import { MathematicsAnimation, MathVariant } from './MathematicsAnimation';

interface SubjectAnimationProps {
  subject: SubjectType;
  isActive: boolean;
  className?: string;
  variant?: string;
  onVariantChange?: (variant: string) => void;
  showSelector?: boolean;
}

export const SubjectAnimation: React.FC<SubjectAnimationProps> = ({
  subject,
  isActive,
  className = '',
  variant,
}) => {
  return (
    <div className={`subject-animation-container transition-all duration-300 ${className}`}>
      {subject === 'Physics' && (
        <PhysicsAnimation
          isActive={isActive}
          variant={(variant as PhysicsVariant) || 'cradle'}
        />
      )}
      {subject === 'Chemistry' && (
        <ChemistryAnimation
          isActive={isActive}
          variant={(variant as ChemistryVariant) || 'atom'}
        />
      )}
      {subject === 'Biology' && (
        <BiologyAnimation
          isActive={isActive}
          variant={(variant as BiologyVariant) || 'dna'}
        />
      )}
      {subject === 'Mathematics' && (
        <MathematicsAnimation
          isActive={isActive}
          variant={(variant as MathVariant) || 'complex'}
        />
      )}
    </div>
  );
};
