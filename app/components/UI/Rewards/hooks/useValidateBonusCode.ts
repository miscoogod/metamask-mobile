import { useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import Engine from '../../../../core/Engine';
import { selectRewardsSubscriptionId } from '../../../../selectors/rewards';
import { strings } from '../../../../../locales/i18n';

export interface UseValidateBonusCodeResult {
  /**
   * Current bonus code value
   */
  bonusCode: string;
  /**
   * Function to update the bonus code and trigger validation when 6 chars
   */
  setBonusCode: (code: string) => void;
  /**
   * Whether validation is currently in progress
   */
  isValidating: boolean;
  /**
   * Whether the current bonus code is valid
   */
  isValid: boolean;
  /**
   * Whether an unknown error occurred while validating the bonus code
   */
  isUnknownError: boolean;
  /**
   * Error message from validation
   */
  error: string;
}

/**
 * Custom hook for validating bonus codes.
 * Validates automatically when the code reaches exactly 6 characters.
 *
 * @returns UseValidateBonusCodeResult object with validation state and methods
 */
export const useValidateBonusCode = (): UseValidateBonusCodeResult => {
  const subscriptionId = useSelector(selectRewardsSubscriptionId);
  const [bonusCode, setBonusCodeState] = useState('');
  const [error, setError] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [unknownError, setUnknownError] = useState(false);

  const validateCode = useCallback(
    async (code: string) => {
      if (!subscriptionId) {
        setError('No subscription found. Please try again.');
        return;
      }

      setError('');
      setUnknownError(false);
      setIsValidating(true);

      try {
        const valid = await Engine.controllerMessenger.call(
          'RewardsController:validateBonusCode',
          code,
          subscriptionId,
        );

        if (!valid) {
          setError(strings('rewards.error_messages.invalid_bonus_code'));
        }
      } catch {
        setUnknownError(true);
        setError('Unknown error');
      } finally {
        setIsValidating(false);
      }
    },
    [subscriptionId],
  );

  const setBonusCode = useCallback(
    (code: string) => {
      const refinedCode = code.trim().toUpperCase();
      setBonusCodeState(refinedCode);
      setError('');
      setUnknownError(false);

      if (refinedCode.length === 6) {
        validateCode(refinedCode);
      }
    },
    [validateCode],
  );

  const isValid = bonusCode.length === 6 && !error && !isValidating;

  return {
    bonusCode,
    setBonusCode,
    isValidating,
    isValid,
    isUnknownError: unknownError,
    error,
  };
};

export default useValidateBonusCode;
