import { render, screen, waitFor } from '@testing-library/react';
import { Espelho } from './Espelho';

describe('Espelho', () => {
  const stop = vi.fn();
  const getUserMedia = vi.fn();

  beforeEach(() => {
    stop.mockReset();
    getUserMedia.mockReset();
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia },
    });
  });

  it('mostra a câmera só na tela e desliga ao sair', async () => {
    getUserMedia.mockResolvedValue({ getTracks: () => [{ stop }] });
    const { unmount } = render(<Espelho />);
    await waitFor(() => expect(screen.getByTestId('espelho')).toHaveAttribute('data-ligado', 'true'));
    expect(getUserMedia).toHaveBeenCalledWith(expect.objectContaining({ video: expect.anything() }));
    // Nunca pede o microfone junto (o espelho é só imagem).
    expect(getUserMedia.mock.calls[0]?.[0]).not.toHaveProperty('audio');
    unmount();
    expect(stop).toHaveBeenCalled();
  });

  it('sem permissão, some sem atrapalhar', async () => {
    getUserMedia.mockRejectedValue(new Error('negado'));
    render(<Espelho />);
    await waitFor(() => expect(getUserMedia).toHaveBeenCalled());
    expect(screen.getByTestId('espelho')).not.toHaveAttribute('data-ligado');
    expect(screen.getByTestId('espelho')).toHaveClass('hidden');
  });
});
