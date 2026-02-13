import { renderHook, act } from '@testing-library/react-hooks';
import { useSelector } from 'react-redux';
import { useValidateBonusCode } from './useValidateBonusCode';
import Engine from '../../../../core/Engine';

// Mock dependencies
jest.mock('react-redux', () => ({
  useSelector: jest.fn(),
}));

jest.mock('../../../../selectors/rewards', () => ({
  selectRewardsSubscriptionId: jest.fn(),
}));

jest.mock('../../../../core/Engine', () => ({
  controllerMessenger: {
    call: jest.fn(),
  },
}));

jest.mock('../../../../../locales/i18n', () => ({
  strings: jest.fn((key: string) => key),
}));

describe('useValidateBonusCode', () => {
  const mockUseSelector = useSelector as jest.MockedFunction<
    typeof useSelector
  >;
  const mockEngineCall = Engine.controllerMessenger.call as jest.MockedFunction<
    typeof Engine.controllerMessenger.call
  >;

  const mockSubscriptionId = 'test-subscription-id';

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseSelector.mockReturnValue(mockSubscriptionId);
  });

  it('should initialize with correct default values', () => {
    const { result } = renderHook(() => useValidateBonusCode());

    expect(result.current.bonusCode).toBe('');
    expect(result.current.isValidating).toBe(false);
    expect(result.current.isValid).toBe(false);
    expect(result.current.isUnknownError).toBe(false);
    expect(typeof result.current.setBonusCode).toBe('function');
  });

  it('should not trigger validation for codes shorter than 6 characters', () => {
    const { result } = renderHook(() => useValidateBonusCode());

    act(() => {
      result.current.setBonusCode('ABC');
    });

    expect(result.current.bonusCode).toBe('ABC');
    expect(result.current.isValid).toBe(false);
    expect(mockEngineCall).not.toHaveBeenCalled();
  });

  it('should not trigger validation for codes longer than 6 characters', () => {
    const { result } = renderHook(() => useValidateBonusCode());

    act(() => {
      result.current.setBonusCode('ABCDEFG');
    });

    expect(result.current.bonusCode).toBe('ABCDEFG');
    expect(mockEngineCall).not.toHaveBeenCalled();
  });

  it('should convert code to uppercase and trim', async () => {
    mockEngineCall.mockResolvedValueOnce(true);

    const { result } = renderHook(() => useValidateBonusCode());

    await act(async () => {
      result.current.setBonusCode('  abc123  ');
    });

    expect(result.current.bonusCode).toBe('ABC123');
    expect(mockEngineCall).toHaveBeenCalledWith(
      'RewardsController:validateBonusCode',
      'ABC123',
      mockSubscriptionId,
    );
  });

  it('should validate successfully for a valid bonus code', async () => {
    mockEngineCall.mockResolvedValueOnce(true);

    const { result } = renderHook(() => useValidateBonusCode());

    await act(async () => {
      result.current.setBonusCode('BNS123');
    });

    expect(result.current.isValid).toBe(true);
    expect(result.current.isValidating).toBe(false);
    expect(result.current.isUnknownError).toBe(false);
    expect(mockEngineCall).toHaveBeenCalledWith(
      'RewardsController:validateBonusCode',
      'BNS123',
      mockSubscriptionId,
    );
  });

  it('should set error when validation returns false', async () => {
    mockEngineCall.mockResolvedValueOnce(false);

    const { result } = renderHook(() => useValidateBonusCode());

    await act(async () => {
      result.current.setBonusCode('BNS123');
    });

    expect(result.current.isValid).toBe(false);
    expect(result.current.isValidating).toBe(false);
  });

  it('should set error when no subscription ID available', async () => {
    mockUseSelector.mockReturnValue(null);

    const { result } = renderHook(() => useValidateBonusCode());

    await act(async () => {
      result.current.setBonusCode('BNS123');
    });

    expect(result.current.isValid).toBe(false);
    expect(mockEngineCall).not.toHaveBeenCalled();
  });

  it('should set isUnknownError when validation fails with network error', async () => {
    mockEngineCall.mockRejectedValueOnce(new Error('Network error'));

    const { result } = renderHook(() => useValidateBonusCode());

    await act(async () => {
      result.current.setBonusCode('BNS123');
    });

    expect(result.current.isUnknownError).toBe(true);
    expect(result.current.isValid).toBe(false);
    expect(result.current.isValidating).toBe(false);
  });

  it('should clear error and unknownError when code changes', async () => {
    mockEngineCall.mockRejectedValueOnce(new Error('Network error'));

    const { result } = renderHook(() => useValidateBonusCode());

    await act(async () => {
      result.current.setBonusCode('BNS123');
    });

    expect(result.current.isUnknownError).toBe(true);

    act(() => {
      result.current.setBonusCode('XYZ');
    });

    expect(result.current.isUnknownError).toBe(false);
  });
});
