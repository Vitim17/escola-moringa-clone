import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BookOpen, Mail, Lock, User, ArrowLeft } from "lucide-react";
import { z } from "zod";
import { useReducedMotionSafe, motionConfig } from "@/lib/motion";

const signUpSchema = z.object({
  fullName: z.string().min(2, "Nome deve ter pelo menos 2 caracteres").max(100),
  email: z.string().email("Email inválido").max(255),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres").max(100),
});

const signInSchema = z.object({
  email: z.string().email("Email inválido").max(255),
  password: z.string().min(1, "Senha é obrigatória").max(100),
});

export default function Auth() {
  const [searchParams] = useSearchParams();
  const isSignUp = searchParams.get("mode") === "signup";
  const [mode, setMode] = useState<"signin" | "signup">(isSignUp ? "signup" : "signin");
  const [direction, setDirection] = useState<"forward" | "backward">(isSignUp ? "forward" : "backward");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotionSafe();

  // Ângulo máximo aproximado da página durante o flip
  const maxFlipAngle = 75;
  const baseStrength = (() => {
    const abs = maxFlipAngle;
    if (abs <= 6) return 0;
    const t = Math.min(1, (abs - 6) / (abs - 6)); // normaliza para [0,1]
    // smoothstep
    return t * t * (3 - 2 * t);
  })();

  const flipVariants = {
    initial: (custom: "forward" | "backward") =>
      reducedMotion
        ? { opacity: 0, y: 16, filter: "blur(4px)" }
        : {
            opacity: 0,
            rotateY: custom === "forward" ? -75 : 75,
            x: 0,
            filter: "blur(2px)",
          },
    animate: {
      opacity: 1,
      rotateY: 0,
      x: 0,
      filter: "blur(0px)",
      transition: {
        duration: reducedMotion ? 0.2 : 0.6,
        ease: reducedMotion ? motionConfig.easeOut : ([0.16, 1, 0.3, 1] as any),
      },
    },
    exit: (custom: "forward" | "backward") =>
      reducedMotion
        ? { opacity: 0, y: -16, filter: "blur(4px)" }
        : {
            opacity: 0,
            rotateY: custom === "forward" ? 75 : -75,
            x: 0,
            filter: "blur(3px)",
            transition: {
              duration: 0.55,
              ease: [0.16, 1, 0.3, 1] as any,
            },
          },
  };

  const foldVariants = {
    initial: {
      opacity: reducedMotion ? 0 : baseStrength * 0.62,
    },
    animate: {
      opacity: 0,
      transition: { duration: reducedMotion ? 0.2 : 0.6, ease: [0.16, 1, 0.3, 1] as any },
    },
    exit: {
      opacity: reducedMotion ? 0 : baseStrength * 0.62,
    },
  };

  const specVariants = {
    initial: {
      opacity: reducedMotion ? 0 : baseStrength * 0.48,
    },
    animate: {
      opacity: 0,
      transition: { duration: reducedMotion ? 0.2 : 0.6, ease: [0.16, 1, 0.3, 1] as any },
    },
    exit: {
      opacity: reducedMotion ? 0 : baseStrength * 0.48,
    },
  };

  const vignetteVariants = {
    initial: {
      opacity: reducedMotion ? 0 : baseStrength * 0.22,
    },
    animate: {
      opacity: 0,
      transition: { duration: reducedMotion ? 0.2 : 0.6, ease: [0.16, 1, 0.3, 1] as any },
    },
    exit: {
      opacity: reducedMotion ? 0 : baseStrength * 0.22,
    },
  };

  const shadowVariants = {
    initial: (custom: "forward" | "backward") =>
      reducedMotion
        ? { opacity: 0 }
        : {
            opacity: 0.25,
            x: custom === "forward" ? -8 : 8,
          },
    animate: {
      opacity: 0.45,
      x: 0,
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as any },
    },
    exit: {
      opacity: 0,
      x: 0,
      transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as any },
    },
  };

  const handleSwitchMode = (next: "signin" | "signup") => {
    if (next === mode) return;
    setDirection(next === "signup" ? "forward" : "backward");
    setMode(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    try {
      if (mode === "signup") {
        const result = signUpSchema.safeParse({ fullName, email, password });
        if (!result.success) {
          const fieldErrors: Record<string, string> = {};
          result.error.errors.forEach((err) => {
            if (err.path[0]) {
              fieldErrors[err.path[0] as string] = err.message;
            }
          });
          setErrors(fieldErrors);
          setLoading(false);
          return;
        }

        const { error } = await signUp(email, password, fullName);
        if (!error) {
          navigate("/dashboard");
        }
      } else {
        const result = signInSchema.safeParse({ email, password });
        if (!result.success) {
          const fieldErrors: Record<string, string> = {};
          result.error.errors.forEach((err) => {
            if (err.path[0]) {
              fieldErrors[err.path[0] as string] = err.message;
            }
          });
          setErrors(fieldErrors);
          setLoading(false);
          return;
        }

        const { error } = await signIn(email, password);
        if (!error) {
          navigate("/dashboard");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh overflow-x-clip bg-background">
      {/* Left side - Form */}
      <div className="flex flex-1 flex-col justify-center px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md" style={{ perspective: 1600 }}>
          <Link
            to="/"
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 focus-ring rounded-lg w-fit"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Voltar ao início
          </Link>

          <div className="flex items-center gap-3 mb-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary shadow-card">
              <BookOpen className="h-6 w-6 text-primary-foreground" aria-hidden />
            </div>
            <div className="flex flex-col">
              <span className="font-heading text-xl font-bold text-foreground">
                ESCOLA MORINGA
              </span>
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={mode}
              className="relative rounded-2xl border border-border bg-card shadow-xl px-6 py-8 sm:px-8 overflow-hidden"
              style={{ transformStyle: "preserve-3d" }}
              custom={direction}
              variants={flipVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              {/* Cast shadow */}
              <motion.div
                aria-hidden
                className="pointer-events-none absolute -inset-4 rounded-3xl bg-black/40 blur-2xl"
                variants={shadowVariants}
                custom={direction}
              />
              {/* Fold shadow */}
              {!reducedMotion && (
                <motion.div
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 left-1/2 w-1/3 -translate-x-1/2 mix-blend-multiply"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(0,0,0,0) 49.4%, rgba(0,0,0,1) 50%, rgba(0,0,0,0) 50.6%)",
                  }}
                  variants={foldVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                />
              )}
              {/* Specular highlight */}
              {!reducedMotion && (
                <motion.div
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 left-1/2 w-1/3 -translate-x-1/2"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(255,255,255,0) 49.4%, rgba(255,255,255,1) 50%, rgba(255,255,255,0) 50.6%)",
                  }}
                  variants={specVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                />
              )}
              {/* Vignette sutil para profundidade */}
              {!reducedMotion && (
                <motion.div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-[1.5rem] bg-[radial-gradient(circle_at_center,_rgba(0,0,0,0.9),_transparent_70%)] mix-blend-multiply"
                  variants={vignetteVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                />
              )}

              <div className="relative z-10">
                <h2 className="font-heading text-3xl font-bold text-foreground mb-2">
                  {mode === "signin" ? "Bem-vindo de volta!" : "Crie sua conta"}
                </h2>
                <p className="text-muted-foreground mb-8">
                  {mode === "signin"
                    ? "Entre para acessar seus cursos"
                    : "Junte-se à nossa comunidade de agricultores"}
                </p>

                <form onSubmit={handleSubmit} className="space-y-5">
                  {mode === "signup" && (
              <div className="space-y-2">
                <Label htmlFor="fullName">Nome completo</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="Seu nome"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="pl-10"
                  />
                </div>
                {errors.fullName && (
                  <p className="text-sm text-destructive">{errors.fullName}</p>
                )}
              </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="seu@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    {errors.email && (
                      <p className="text-sm text-destructive">{errors.email}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Senha</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    {errors.password && (
                      <p className="text-sm text-destructive">{errors.password}</p>
                    )}
                  </div>

                  <Button type="submit" className="w-full" size="lg" disabled={loading}>
                    {loading
                      ? "Carregando..."
                      : mode === "signin"
                      ? "Entrar"
                      : "Criar conta"}
                  </Button>
                </form>

                <div className="mt-6 text-center">
                  {mode === "signin" ? (
                    <p className="text-sm text-muted-foreground">
                      Não tem uma conta?{" "}
                      <button
                        onClick={() => handleSwitchMode("signup")}
                        className="relative inline-flex items-center font-semibold text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background
                          after:block after:h-[2px] after:w-0 after:bg-current after:transition-all after:duration-200 hover:after:w-full"
                      >
                        Cadastre-se
                      </button>
                    </p>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Já tem uma conta?{" "}
                      <button
                        onClick={() => handleSwitchMode("signin")}
                        className="relative inline-flex items-center font-semibold text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background
                          after:block after:h-[2px] after:w-0 after:bg-current after:transition-all after:duration-200 hover:after:w-full"
                      >
                        Entrar
                      </button>
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Right side - Image */}
      <div className="hidden lg:flex flex-1 bg-gradient-hero items-center justify-center p-12">
        <div className="max-w-lg text-center text-primary-foreground">
          <h3 className="font-heading text-3xl font-bold mb-4">
            Aprenda sobre Moringa
          </h3>
          <p className="text-lg opacity-90 mb-6">
            Acesse ebooks, vídeos e conteúdos exclusivos sobre cultivo,
            benefícios e comercialização da moringa oleifera.
          </p>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="bg-primary-foreground/10 rounded-lg p-4">
              <div className="font-heading text-2xl font-bold">100+</div>
              <div className="opacity-80">Aulas</div>
            </div>
            <div className="bg-primary-foreground/10 rounded-lg p-4">
              <div className="font-heading text-2xl font-bold">50+</div>
              <div className="opacity-80">Livros</div>
            </div>
            <div className="bg-primary-foreground/10 rounded-lg p-4">
              <div className="font-heading text-2xl font-bold">1000+</div>
              <div className="opacity-80">Alunos</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
