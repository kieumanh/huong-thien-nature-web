type Turnstile = {
  render(container: HTMLElement, options: Record<string, unknown>): string;
  reset(widget: string): void;
};

declare global {
  interface Window { turnstile?: Turnstile }
}

let loading: Promise<Turnstile> | undefined;

export function loadTurnstile(): Promise<Turnstile> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    const failed = () => {
      clearTimeout(timer);
      script.remove();
      reject(new Error('Verification unavailable'));
    };
    const timer = setTimeout(failed, 15_000);
    script.onload = () => {
      clearTimeout(timer);
      if (window.turnstile) resolve(window.turnstile);
      else failed();
    };
    script.onerror = failed;
    document.head.append(script);
  }).catch(error => {
    loading = undefined;
    throw error;
  });
  return loading;
}
