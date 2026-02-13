/**
 * Component view tests for PerpsSelectModifyActionView.
 * State-driven via Redux (initialStatePerps); no hook/selector mocks.
 * Run with: yarn jest -c jest.config.view.js PerpsSelectModifyActionView.view.test
 */
import '../../../../../util/test/component-view/mocks';
import { fireEvent, screen } from '@testing-library/react-native';
import Routes from '../../../../../constants/navigation/Routes';
import { getModifyActionLabels } from '../../../../../util/test/component-view/helpers/perpsViewTestHelpers';
import { renderPerpsSelectModifyActionView } from '../../../../../util/test/component-view/renderers/perpsViewRenderer';

describe('PerpsSelectModifyActionView', () => {
  it('renders the modify action sheet with options', () => {
    renderPerpsSelectModifyActionView();
    const labels = getModifyActionLabels();

    expect(screen.getByText(labels.addPosition)).toBeOnTheScreen();
    expect(screen.getByText(labels.reducePosition)).toBeOnTheScreen();
    expect(screen.getByText(labels.flipPosition)).toBeOnTheScreen();
  });

  it('navigates to order confirmation when add to position is selected', async () => {
    renderPerpsSelectModifyActionView();
    const labels = getModifyActionLabels();

    fireEvent.press(screen.getByText(labels.addPosition));

    expect(await screen.findByTestId('route-order-confirmation')).toBeOnTheScreen();
  });

  it('navigates to close position route when reduce position is selected', async () => {
    renderPerpsSelectModifyActionView();
    const labels = getModifyActionLabels();

    fireEvent.press(screen.getByText(labels.reducePosition));

    expect(
      await screen.findByTestId(`route-${Routes.PERPS.CLOSE_POSITION}`),
    ).toBeOnTheScreen();
  });

  it('navigates to order confirmation when flip position is selected', async () => {
    renderPerpsSelectModifyActionView();
    const labels = getModifyActionLabels();

    fireEvent.press(screen.getByText(labels.flipPosition));

    expect(await screen.findByTestId('route-order-confirmation')).toBeOnTheScreen();
  });
});
