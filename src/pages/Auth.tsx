import { FormEvent, memo, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { ArrowLeft, Building2, Sparkles, Cloud, MonitorCog, LockKeyhole, PanelsTopLeft } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/brand/BrandMark";
import { IconBadge } from "@/components/ds";

interface AuthFlipCardProps {
  initialRegisterView: boolean;
}

const AuthRightPanel = memo(function AuthRightPanel() {
  return (
    <div className="relative hidden flex-1 items-center justify-center p-12 lg:flex">
      <div className="absolute inset-0 bg-gradient-violet" />
      <div className="absolute inset-0 premium-noise opacity-60" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_18%,rgba(18,189,244,0.28),transparent_32%)]" />
      <div className="relative z-10 max-w-xl text-primary-foreground">
        <div className="mb-8 overflow-hidden rounded-3xl border border-white/20 bg-white/95 p-3 shadow-2xl">
          <img
            src="/LOGO%20(2).png"
            alt="V.A Serviços Digitais"
            className="w-full rounded-2xl object-cover"
            loading="eager"
            decoding="async"
          />
        </div>
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.16em]">
          <Sparkles className="h-3.5 w-3.5" />
          Plataforma Enterprise
        </p>
        <h3 className="mb-4 font-heading text-4xl font-bold leading-tight">
          Treinamentos corporativos com padrão digital.
        </h3>
        <p className="mb-6 text-lg text-primary-foreground/85">
          Controle onboarding, compliance e capacitação contínua em uma experiência premium para equipes de alta performance.
        </p>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md">
            <div className="font-heading text-2xl font-bold">800+</div>
            <div className="opacity-80">Empresas</div>
          </div>
          <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md">
            <div className="font-heading text-2xl font-bold">99.9%</div>
            <div className="opacity-80">Disponibilidade</div>
          </div>
          <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md">
            <div className="font-heading text-2xl font-bold">24/7</div>
            <div className="opacity-80">Acesso</div>
          </div>
        </div>
        <div className="mt-8 space-y-2 rounded-2xl border border-white/20 bg-black/20 p-4 backdrop-blur-md">
          <div className="flex items-center gap-2 text-sm"><IconBadge icon={LockKeyhole} variant="light" size="sm" /> Segurança e compliance por padrão</div>
          <div className="flex items-center gap-2 text-sm"><IconBadge icon={Building2} variant="light" size="sm" /> Onboarding estruturado para grandes operações</div>
          <div className="flex items-center gap-2 text-sm"><IconBadge icon={Cloud} variant="light" size="sm" /> Cloud, hosting e disponibilidade contínua</div>
          <div className="flex items-center gap-2 text-sm"><IconBadge icon={MonitorCog} variant="light" size="sm" /> Sistemas, apps e portais para empresas</div>
          <div className="flex items-center gap-2 text-sm"><IconBadge icon={PanelsTopLeft} variant="light" size="sm" /> Trilhas obrigatórias com rastreabilidade</div>
        </div>
      </div>
    </div>
  );
});

function AuthFlipCard({ initialRegisterView }: AuthFlipCardProps) {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const [isRegisterView, setIsRegisterView] = useState(initialRegisterView);
  const { signIn, signUp } = useAuth();

  const sceneRef = useRef<HTMLDivElement>(null);
  const loginContentRef = useRef<HTMLDivElement>(null);
  const registerContentRef = useRef<HTMLDivElement>(null);
  const [cardHeight, setCardHeight] = useState<number>(440);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useLayoutEffect(() => {
    const scene = sceneRef.current;
    const loginContent = loginContentRef.current;
    const registerContent = registerContentRef.current;
    if (!scene || !loginContent || !registerContent) return;

    const updateHeight = () => {
      const loginHeight = loginContent.scrollHeight;
      const registerHeight = registerContent.scrollHeight;
      const targetHeight = isRegisterView ? registerHeight : loginHeight;
      setCardHeight(Math.max(540, Math.ceil(targetHeight + 56)));
    };

    updateHeight();

    const observer = new ResizeObserver(() => updateHeight());
    observer.observe(loginContent);
    observer.observe(registerContent);
    window.addEventListener("resize", updateHeight);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateHeight);
    };
  }, [isRegisterView]);

  const goToRegister = () => {
    setErrorMessage("");
    setIsRegisterView(true);
  };

  const goToLogin = () => {
    setErrorMessage("");
    setIsRegisterView(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>, registerMode: boolean) => {
    event.preventDefault();
    setErrorMessage("");
    setLoading(true);

    try {
      if (registerMode) {
        if (!fullName.trim()) {
          setErrorMessage("Informe seu nome completo.");
          return;
        }
        const { error } = await signUp(email, password, fullName.trim());
        if (error) {
          setErrorMessage(error.message);
          return;
        }
      } else {
        const { error } = await signIn(email, password);
        if (error) {
          setErrorMessage(error.message);
          return;
        }
      }

      navigate("/escola");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      ref={sceneRef}
      className="auth-flip-scene transition-[height] duration-300 ease-out"
      style={{ height: cardHeight }}
    >
            {reducedMotion ? (
              <div className="auth-flip-face relative rounded-3xl border border-border bg-white/90 px-6 py-8 pb-14 shadow-xl backdrop-blur-xl sm:px-8">
                <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-brand-cyan/20 blur-3xl" />
                <div className="relative z-10">
                  <h2 className="mb-2 font-heading text-3xl font-bold text-foreground">
                    {isRegisterView ? "Crie sua conta corporativa" : "Acesse sua área corporativa"}
                  </h2>
                  <p className="mb-8 text-muted-foreground">
                    {isRegisterView
                      ? "Cadastre-se para iniciar treinamentos, onboarding e trilhas obrigatórias."
                      : "Centralize treinamentos, progresso e materiais da sua empresa."}
                  </p>
                  <form className="space-y-4" onSubmit={(event) => handleSubmit(event, isRegisterView)}>
                    {isRegisterView && (
                      <div>
                        <label className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Nome completo</label>
                        <Input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="mt-1"
                          placeholder="Seu nome"
                        />
                      </div>
                    )}
                    <div>
                      <label className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">E-mail corporativo</label>
                      <Input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1"
                        placeholder="voce@email.com"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Senha</label>
                      <Input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="mt-1"
                        placeholder="********"
                        minLength={6}
                        required
                      />
                    </div>
                    {errorMessage && (
                      <p className="text-sm text-destructive" role="alert">
                        {errorMessage}
                      </p>
                    )}
                    <Button type="submit" disabled={loading} loading={loading} variant="cta" size="lg" className="w-full">
                      {isRegisterView ? "Criar conta" : "Entrar"}
                    </Button>
                  </form>
                  <p className="mt-8 flex flex-wrap items-center justify-center gap-2 pb-2 text-center text-sm text-brand-navy/70">
                    {isRegisterView ? "Já tem conta?" : "Ainda não tem conta?"}{" "}
                    <button
                      type="button"
                      onClick={isRegisterView ? goToLogin : goToRegister}
                      className="inline-flex items-center rounded-full border border-brand-blue/15 bg-brand-blue/10 px-3 py-1 font-bold text-brand-blue transition-all hover:-translate-y-0.5 hover:bg-brand-blue/15 hover:text-brand-navy focus-ring"
                    >
                      {isRegisterView ? "Entrar" : "Criar conta"}
                    </button>
                  </p>
                </div>
              </div>
            ) : (
              <div className={`auth-flip-card ${isRegisterView ? "is-flipped" : ""}`}>
                <div className="auth-flip-face auth-flip-front rounded-3xl border border-border bg-white/90 px-6 py-8 pb-14 shadow-xl backdrop-blur-xl sm:px-8">
                  <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-brand-cyan/20 blur-3xl" />
                  <div ref={loginContentRef} className="relative z-10">
                    <h2 className="mb-2 font-heading text-3xl font-bold text-foreground">
                      Acesse sua área corporativa
                    </h2>
                    <p className="mb-8 text-muted-foreground">
                      Centralize treinamentos, progresso e materiais da sua empresa.
                    </p>
                    <form className="space-y-4" onSubmit={(event) => handleSubmit(event, false)}>
                      <div>
                        <label className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">E-mail corporativo</label>
                        <Input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="mt-1"
                          placeholder="voce@email.com"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Senha</label>
                        <Input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="mt-1"
                          placeholder="********"
                          minLength={6}
                          required
                        />
                      </div>
                      {errorMessage && (
                        <p className="text-sm text-destructive" role="alert">
                          {errorMessage}
                        </p>
                      )}
                      <Button type="submit" disabled={loading} loading={loading} variant="cta" size="lg" className="w-full">
                        Entrar
                      </Button>
                    </form>
                    <p className="mt-8 flex flex-wrap items-center justify-center gap-2 pb-2 text-center text-sm text-brand-navy/70">
                      Ainda não tem conta?{" "}
                      <button
                        type="button"
                        onClick={goToRegister}
                        className="inline-flex items-center rounded-full border border-brand-blue/15 bg-brand-blue/10 px-3 py-1 font-bold text-brand-blue transition-all hover:-translate-y-0.5 hover:bg-brand-blue/15 hover:text-brand-navy focus-ring"
                      >
                        Criar conta
                      </button>
                    </p>
                  </div>
                </div>

                <div className="auth-flip-face auth-flip-back rounded-3xl border border-border bg-white/90 px-6 py-8 pb-14 shadow-xl backdrop-blur-xl sm:px-8">
                  <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-brand-cyan/20 blur-3xl" />
                  <div ref={registerContentRef} className="relative z-10">
                    <h2 className="mb-2 font-heading text-3xl font-bold text-foreground">
                      Crie sua conta corporativa
                    </h2>
                    <p className="mb-8 text-muted-foreground">
                      Cadastre-se para iniciar treinamentos, onboarding e trilhas obrigatórias.
                    </p>
                    <form className="space-y-4" onSubmit={(event) => handleSubmit(event, true)}>
                      <div>
                        <label className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Nome completo</label>
                        <Input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="mt-1"
                          placeholder="Seu nome"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">E-mail corporativo</label>
                        <Input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="mt-1"
                          placeholder="voce@email.com"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Senha</label>
                        <Input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="mt-1"
                          placeholder="********"
                          minLength={6}
                          required
                        />
                      </div>
                      {errorMessage && (
                        <p className="text-sm text-destructive" role="alert">
                          {errorMessage}
                        </p>
                      )}
                      <Button type="submit" disabled={loading} loading={loading} variant="cta" size="lg" className="w-full">
                        Criar conta
                      </Button>
                    </form>
                    <p className="mt-8 flex flex-wrap items-center justify-center gap-2 pb-2 text-center text-sm text-brand-navy/70">
                      Já tem conta?{" "}
                      <button
                        type="button"
                        onClick={goToLogin}
                        className="inline-flex items-center rounded-full border border-brand-blue/15 bg-brand-blue/10 px-3 py-1 font-bold text-brand-blue transition-all hover:-translate-y-0.5 hover:bg-brand-blue/15 hover:text-brand-navy focus-ring"
                      >
                        Entrar
                      </button>
                    </p>
                  </div>
                </div>
              </div>
            )}
    </div>
  );
}

export default function Auth() {
  const location = useLocation();
  const initialRegisterView = location.pathname === "/cadastro";

  return (
    <div className="relative flex min-h-dvh overflow-x-clip bg-background text-foreground">
      <div className="pointer-events-none absolute inset-0 premium-noise" />
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full va-orb blur-2xl" />
      <div className="relative flex flex-1 flex-col justify-center px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="w-full sm:mx-auto sm:max-w-md">
          <Link
            to="/login"
            className="mb-8 flex w-fit items-center gap-2 rounded-xl border border-border bg-white/80 px-3 py-2 text-muted-foreground shadow-sm transition hover:bg-white hover:text-foreground focus-ring"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Voltar ao login
          </Link>

          <BrandMark className="mb-6 sm:mb-8" subtitle="Enterprise Digital Intelligence" />
          <details className="mb-6 rounded-2xl border border-brand-blue/20 bg-gradient-to-br from-brand-navy/8 via-white/80 to-brand-purple/10 p-4 shadow-sm lg:hidden">
            <summary className="cursor-pointer list-none font-heading text-sm font-semibold text-brand-navy outline-none [&::-webkit-details-marker]:hidden">
              Plataforma enterprise — segurança e trilhas corporativas
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Treinamentos com rastreio de progresso, materiais protegidos e experiência alinhada ao padrão digital V.A.
            </p>
          </details>
          <AuthFlipCard initialRegisterView={initialRegisterView} />
        </div>
      </div>
      <AuthRightPanel />
    </div>
  );
}
