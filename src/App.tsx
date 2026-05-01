import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, useMotionTemplate, useScroll, useMotionValueEvent } from 'motion/react';
import { 
  Diamond, 
  Sparkles, 
  EyeOff, 
  Lock, 
  Zap, 
  PlayCircle, 
  Headphones, 
  BookOpen, 
  Users, 
  Video, 
  Star, 
  CheckCircle2, 
  ShieldCheck, 
  ChevronDown,
  ArrowRight,
  BrainCircuit,
  Globe2,
  Compass
} from 'lucide-react';

// --- Reusable Animated Components ---

const FadeIn = ({ children, delay = 0, className = "" }: { children: React.ReactNode, delay?: number, className?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ duration: 0.8, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
    className={className}
  >
    {children}
  </motion.div>
);

const TiltCard = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateY, rotateX, transformStyle: "preserve-3d" }}
      className={`relative ${className}`}
    >
      <div style={{ transform: "translateZ(30px)" }}>
        {children}
      </div>
    </motion.div>
  );
};

const MagneticButton = ({ children, className = "", onClick, href, target, rel }: any) => {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springConfig = { damping: 15, stiffness: 150, mass: 0.1 };
  const springX = useSpring(x, springConfig);
  const springY = useSpring(y, springConfig);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set((e.clientX - centerX) * 0.2);
    y.set((e.clientY - centerY) * 0.2);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const Component = href ? 'a' : 'button';

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      className="inline-block"
    >
      <Component href={href} onClick={onClick} target={target} rel={rel} className={className}>
        {children}
      </Component>
    </motion.div>
  );
};

// --- Main App ---

export default function App() {
  const [showStickyCTA, setShowStickyCTA] = useState(false);
  
  // Performance Optimization: Use MotionValues instead of React state to prevent full-page re-renders on mouse move
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  
  // Performance Optimization: Use Framer Motion's optimized scroll listener
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (latest) => {
    const shouldShow = latest > 600;
    if (showStickyCTA !== shouldShow) {
      setShowStickyCTA(shouldShow);
    }
  });

  // Helper to read cookies for Meta CAPI (fbp, fbc)
  const getCookie = (name: string) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift();
    return undefined;
  };

  // Track event via backend API (Meta CAPI)
  const trackEventCAPI = async (eventName: string) => {
    try {
      await fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventName,
          eventUrl: window.location.href,
          fbp: getCookie('_fbp'),
          fbc: getCookie('_fbc')
        })
      });
    } catch (error) {
      console.error('Failed to track event via CAPI:', error);
    }
  };

  useEffect(() => {
    // Track PageView on mount via CAPI
    trackEventCAPI('PageView');

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };

    // Use passive listener for better scrolling performance
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  };

  const CHECKOUT_LINK = "https://pay.kiwify.com.br/VJbpUVm";

  const handleCheckoutClick = () => {
    // Track InitiateCheckout via CAPI
    trackEventCAPI('InitiateCheckout');
    // Also track via standard Pixel if available
    if (typeof window !== 'undefined' && (window as any).fbq) {
      (window as any).fbq('track', 'InitiateCheckout');
    }
  };

  // Text animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.2 }
    }
  };
  
  const lineVariants = {
    hidden: { opacity: 0, y: 30, filter: "blur(15px)" },
    visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] } }
  };

  return (
    <div className="min-h-screen bg-deep-blue text-white selection:bg-gold/30 selection:text-white relative">
      
      {/* Global Noise Texture */}
      <div className="bg-noise"></div>

      {/* Geometric Grid */}
      <div className="bg-grid"></div>

      {/* Animated Blobs (Aurora Effect) */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-electric-blue/20 filter blur-[120px] animate-blob mix-blend-screen"></div>
        <div className="absolute top-[20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-gold/10 filter blur-[120px] animate-blob animation-delay-2000 mix-blend-screen"></div>
        <div className="absolute bottom-[-20%] left-[20%] w-[60%] h-[60%] rounded-full bg-electric-blue/10 filter blur-[150px] animate-blob animation-delay-4000 mix-blend-screen"></div>
      </div>

      {/* Dynamic Background Glow tracking mouse */}
      <motion.div 
        className="fixed inset-0 pointer-events-none z-0 mix-blend-screen"
        style={{
          background: useMotionTemplate`radial-gradient(circle 800px at ${mouseX}px ${mouseY}px, rgba(30, 144, 255, 0.12), transparent 80%)`
        }}
      />

      {/* 1. HERO SECTION */}
      <section className="relative min-h-screen flex items-center justify-center pt-24 lg:pt-32 pb-20 px-6 overflow-hidden">
        
        {/* 3D Orb / Portal Effect (Moved to background) */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] pointer-events-none z-0 opacity-50">
          <motion.div 
            animate={{ rotate: 360, scale: [1, 1.05, 1] }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full border border-gold/10 border-dashed"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-electric-blue/10 to-gold/5 rounded-full filter blur-[100px] animate-pulse"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full flex flex-col lg:flex-row items-center justify-between gap-16 lg:gap-8">
          
          {/* Left Column: Text Content */}
          <div className="flex-1 text-center lg:text-left max-w-3xl lg:max-w-xl xl:max-w-2xl">
            <motion.div
              initial={{ opacity: 0, scale: 0.8, filter: "blur(10px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="mb-8 inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass-panel text-sm font-semibold tracking-widest uppercase text-gold/90 shadow-[0_0_30px_rgba(212,175,55,0.15)]"
            >
              <Sparkles size={16} className="animate-pulse" />
              <span>Comunidade Cristal</span>
            </motion.div>

            <motion.div variants={containerVariants} initial="hidden" animate="visible" className="mb-8 relative z-10">
              <h1 className="text-4xl md:text-5xl xl:text-6xl font-bold leading-[1.1] tracking-tighter">
                <motion.span variants={lineVariants} className="block text-transparent bg-clip-text bg-gradient-to-b from-white to-white/80 mb-1">
                  A Escola de Ascensão onde você
                </motion.span>
                <motion.span variants={lineVariants} className="block text-transparent bg-clip-text bg-gradient-to-b from-white/90 to-white/50 mb-3">
                  ativa seu Potencial Divino e Aprende a Cocriar uma Realidade
                </motion.span>
                <motion.span 
                  variants={lineVariants}
                  className="gold-gradient-text text-glow inline-block"
                >
                  Mais Próspera, Livre e Alinhada ao Seu Propósito.
                </motion.span>
              </h1>
            </motion.div>


            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.8 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-6"
            >
              <MagneticButton onClick={() => scrollToSection('jornada')} className="btn-gold px-10 py-5 rounded-full text-lg w-full sm:w-auto flex items-center justify-center gap-3">
                QUERO ACESSAR AGORA <ArrowRight size={20} />
              </MagneticButton>
            </motion.div>
          </div>

          {/* Right Column: Founder Image */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, rotate: 2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1.2, delay: 0.5, ease: "easeOut" }}
            className="flex-1 relative w-full max-w-md mx-auto lg:max-w-none lg:w-auto flex justify-center lg:justify-end"
          >
            {/* Decorative background glow for the image */}
            <div className="absolute inset-0 bg-gold/20 blur-[100px] rounded-full" />
            
            {/* The Image Container - Arch Style */}
            <div className="relative aspect-[3/4] w-full max-w-[420px] rounded-t-[200px] rounded-b-3xl overflow-hidden border border-gold/40 shadow-[0_0_50px_rgba(212,175,55,0.25)] group">
              <div className="absolute inset-0 bg-gradient-to-t from-deep-blue via-deep-blue/20 to-transparent z-10" />
              
              {/* Hero Image */}
              <img 
                src="https://69d6a73a7101aa03e09e73e3.imgix.net/Homem%20sob%20a%20luz%20dourada%20em%20Giza.png" 
                alt="Sérgio Cristal Solar nas Pirâmides" 
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              
              {/* Overlay Text */}
              <div className="absolute bottom-0 left-0 right-0 p-8 z-20 text-center">
                <p className="text-gold font-medium tracking-widest text-xs mb-1 uppercase">Fundador</p>
                <p className="text-2xl font-bold text-white mb-1">Sérgio Cristal Solar</p>
                <p className="text-sm text-gray-300">Ancorando a frequência da Nova Terra</p>
              </div>
            </div>
          </motion.div>

        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.5, duration: 1 }}
          className="absolute bottom-6 left-1/2 transform -translate-x-1/2 animate-bounce text-gray-500 hover:text-gold transition-colors cursor-pointer z-20 hidden lg:block"
          onClick={() => scrollToSection('apresentacao')}
        >
          <ChevronDown size={32} />
        </motion.div>
      </section>

      {/* 2. IDENTIFICAÇÃO (DOR) */}
      <section id="apresentacao" className="py-32 px-6 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <FadeIn>
            <motion.div 
              animate={{ rotateY: 360 }} 
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              className="inline-block mb-10"
            >
              <Diamond className="text-gold/60" size={56} />
            </motion.div>
            <p className="text-3xl md:text-5xl leading-snug font-light text-gray-200">
              "Se você sente que o piloto automático está sugando sua vida…<br/>
              que existe um poder adormecido buscando expressão…<br/>
              e que já não cabe mais nas regras deste sistema ilusório…<br/>
              <span className="gold-gradient-text font-bold mt-8 block text-glow">você não está enlouquecendo.<br/>Você está apenas despertando para a sua verdadeira realidade."</span>
            </p>
          </FadeIn>
        </div>
      </section>

      {/* 3. PROBLEMA (QUEBRA DE CRENÇA) */}
      <section className="py-32 px-6 relative z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/40 to-transparent pointer-events-none"></div>
        <div className="max-w-6xl mx-auto relative">
          <FadeIn className="text-center mb-20">
            <h2 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">A Matrix em que você vive</h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">O sistema foi desenhado para manter sua frequência baixa e seu poder oculto.</p>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-8 perspective-1000">
            {[
              { icon: <BrainCircuit size={40} />, title: "Condicionamento Mental", desc: "Crenças limitantes instaladas desde a infância que ditam o que é possível para você." },
              { icon: <Lock size={40} />, title: "Vida Limitada", desc: "A sensação constante de que você está preso em um ciclo de sobrevivência, sem propósito real." },
              { icon: <EyeOff size={40} />, title: "Desconexão da Essência", desc: "O esquecimento de quem você realmente é e do poder cocriador que habita em você." }
            ].map((item, i) => (
              <FadeIn key={i} delay={i * 0.2}>
                <TiltCard className="h-full">
                  <div className="glass-panel p-10 rounded-3xl text-center h-full group">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-electric-blue/10 text-electric-blue mb-8 group-hover:scale-110 group-hover:bg-electric-blue/20 transition-all duration-500">
                      {item.icon}
                    </div>
                    <h3 className="text-2xl font-semibold mb-4">{item.title}</h3>
                    <p className="text-gray-400 leading-relaxed">{item.desc}</p>
                  </div>
                </TiltCard>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SOLUÇÃO & 5. MÉTODO */}
      <section className="py-32 px-6 relative overflow-hidden z-10">
        <div className="absolute top-1/2 right-0 w-[800px] h-[800px] bg-gold/10 rounded-full filter blur-[120px] -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
        
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <FadeIn>
              <h2 className="text-4xl md:text-6xl font-bold mb-8 leading-tight tracking-tight">
                A Comunidade Cristal é uma <br/><span className="gold-gradient-text text-glow">Escola de Ascensão</span>
              </h2>
              <p className="text-xl text-gray-300 mb-10 leading-relaxed font-light">
                Não somos apenas mais um grupo de estudos. Somos um portal de transformação profunda, com estrutura clara, método próprio e uma comunidade elevada.
              </p>
              <div className="space-y-6">
                {['Estrutura clara de evolução', 'Transformação real e palpável', 'Comunidade na mesma frequência'].map((text, i) => (
                  <motion.div 
                    key={i} 
                    whileHover={{ x: 10 }}
                    className="flex items-center gap-5 p-4 rounded-2xl hover:bg-white/5 transition-colors cursor-default"
                  >
                    <div className="w-10 h-10 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center text-gold shadow-[0_0_15px_rgba(212,175,55,0.2)]">
                      <CheckCircle2 size={20} />
                    </div>
                    <span className="text-lg font-medium">{text}</span>
                  </motion.div>
                ))}
              </div>
            </FadeIn>

            <FadeIn delay={0.3}>
              <TiltCard>
                <div className="glass-panel p-12 rounded-[40px] relative overflow-hidden group">
                  <div className="absolute -top-20 -right-20 w-64 h-64 bg-electric-blue/20 rounded-full filter blur-[60px] group-hover:bg-electric-blue/30 transition-colors duration-700"></div>
                  
                  {/* Geometric Detailed Diamond SVG */}
                  <svg width="80" height="80" viewBox="0 0 100 100" className="mb-8 drop-shadow-[0_0_25px_rgba(30,144,255,0.8)] group-hover:scale-105 transition-transform duration-500">
                    <defs>
                      <linearGradient id="diamondGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#87CEFA" />
                        <stop offset="50%" stopColor="#1E90FF" />
                        <stop offset="100%" stopColor="#00008B" />
                      </linearGradient>
                      <linearGradient id="diamondGradLight" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#1E90FF" />
                        <stop offset="100%" stopColor="#E0FFFF" />
                      </linearGradient>
                    </defs>
                    {/* Facet Fills */}
                    <polygon points="50,95 10,40 30,15 70,15 90,40" fill="url(#diamondGrad)" opacity="0.8"/>
                    <polygon points="50,95 10,40 50,40" fill="url(#diamondGradLight)" opacity="0.6"/>
                    <polygon points="50,95 90,40 50,40" fill="url(#diamondGrad)" opacity="0.4"/>
                    <polygon points="10,40 30,15 50,40" fill="url(#diamondGrad)" opacity="0.7"/>
                    <polygon points="90,40 70,15 50,40" fill="url(#diamondGradLight)" opacity="0.5"/>
                    <polygon points="30,15 70,15 50,40" fill="url(#diamondGradLight)" opacity="0.9"/>
                    {/* Geometric Lines */}
                    <polygon points="30,15 70,15 90,40 50,95 10,40" fill="none" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.9"/>
                    <line x1="10" y1="40" x2="90" y2="40" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.9"/>
                    <line x1="30" y1="15" x2="50" y2="40" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.9"/>
                    <line x1="70" y1="15" x2="50" y2="40" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.9"/>
                    <line x1="50" y1="40" x2="50" y2="95" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.9"/>
                  </svg>

                  <h3 className="text-3xl font-bold mb-6 tracking-tight">O Segredo Brilhante da Comunidade Cristal</h3>
                  <p className="text-xl text-gold mb-8 italic font-light">
                    "O único espaço no mundo onde você acessa o Método Diamante Estelar."
                  </p>
                  <div className="text-gray-300 leading-relaxed space-y-5 font-light">
                    <p>Um sistema iniciático, preciso e transformador, criado para lapidar o ser humano em sua forma mais pura e potente.</p>
                    <p>Aqui, você não consome apenas conteúdo…<br/>Você atravessa um processo.</p>
                    <p>Um processo que dissolve camadas de condicionamento, padrões inconscientes e distorções da percepção —<br/>até que reste apenas o que sempre esteve ali:</p>
                    <p className="font-medium text-white text-lg">Sua essência cristalina -</p>
                    <ul className="space-y-3 pl-2">
                      <li className="flex items-start gap-3"><span className="text-gold mt-1">✨</span> <span>Um canal limpo e ancorado.</span></li>
                      <li className="flex items-start gap-3"><span className="text-gold mt-1">✨</span> <span>Uma mente reprogramada.</span></li>
                      <li className="flex items-start gap-3"><span className="text-gold mt-1">✨</span> <span>Um campo energético coerente com a abundância, propósito e expansão.</span></li>
                    </ul>
                    <p className="pt-2">O Método Diamante Estelar não é sobre aprender mais…<br/>É sobre remover o que impede você de ser quem realmente é.</p>
                    <p>E quando isso acontece…</p>
                    <p className="text-xl text-white font-medium italic gold-gradient-text text-glow">
                      Você deixa de tentar manifestar a realidade —<br/>e passa a se tornar a frequência que a cria.
                    </p>
                  </div>
                </div>
              </TiltCard>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* 6. JORNADA DE TRANSFORMAÇÃO */}
      <section id="jornada" className="py-32 px-6 relative z-10">
        <div className="absolute inset-0 bg-black/40 pointer-events-none"></div>
        <div className="max-w-5xl mx-auto relative">
          <FadeIn className="text-center mb-24">
            <h2 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">Sua Jornada de Transformação</h2>
            <p className="text-xl text-gray-400">Um caminho estruturado passo a passo para a sua ascensão.</p>
          </FadeIn>

          <div className="relative">
            {/* Animated Timeline Line */}
            <motion.div 
              initial={{ height: 0 }}
              whileInView={{ height: '100%' }}
              viewport={{ once: true }}
              transition={{ duration: 2, ease: "easeInOut" }}
              className="absolute left-[28px] md:left-1/2 top-0 w-px bg-gradient-to-b from-gold/0 via-gold to-gold/0 md:-translate-x-1/2 shadow-[0_0_10px_rgba(212,175,55,0.5)]"
            ></motion.div>

            {[
              { title: "Quebra da Matrix", desc: "Desconstrução das ilusões e crenças limitantes." },
              { title: "Expansão da Consciência", desc: "Compreensão das leis universais e multidimensionalidade." },
              { title: "Reprogramação Mental", desc: "Instalação de novos padrões de pensamento e crenças." },
              { title: "Elevação Vibracional", desc: "Práticas para manter sua frequência no amor e alegria." },
              { title: "Despertar Cocriador", desc: "Aprenda a manifestar sua realidade conscientemente." },
              { title: "Comunidade", desc: "Conexão com sua Família de Alma." },
              { title: "Lapidação com Mentoria", desc: "Acompanhamento contínuo para ajustes finos." }
            ].map((step, i) => (
              <FadeIn key={i} delay={i * 0.15} className={`relative flex flex-col md:flex-row items-start md:items-center gap-8 mb-16 ${i % 2 === 0 ? 'md:flex-row-reverse' : ''}`}>
                <div className="hidden md:block w-1/2"></div>
                
                {/* Node */}
                <motion.div 
                  whileHover={{ scale: 1.2, rotate: 90 }}
                  className="absolute left-0 md:left-1/2 w-14 h-14 rounded-full bg-deep-blue border-2 border-gold flex items-center justify-center text-gold font-bold text-xl z-10 md:-translate-x-1/2 shadow-[0_0_20px_rgba(212,175,55,0.4)] cursor-default"
                >
                  <motion.div whileHover={{ rotate: -90 }}>{i + 1}</motion.div>
                </motion.div>

                <div className={`w-full md:w-1/2 pl-20 md:pl-0 ${i % 2 === 0 ? 'md:pr-20 md:text-right' : 'md:pl-20'}`}>
                  <TiltCard>
                    <div className="glass-panel p-8 rounded-3xl hover:border-gold/40 transition-colors duration-500 group">
                      <h3 className="text-2xl font-bold mb-3 text-white group-hover:text-gold transition-colors">{step.title}</h3>
                      <p className="text-gray-400 leading-relaxed">{step.desc}</p>
                    </div>
                  </TiltCard>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* 7. O QUE VOCÊ RECEBE */}
      <section className="py-32 px-6 z-10 relative">
        <div className="max-w-7xl mx-auto">
          <FadeIn className="text-center mb-24">
            <h2 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">O Portal da Sua Evolução</h2>
            <p className="text-xl text-gray-400">Tudo o que você precisa para sustentar sua nova frequência.</p>
          </FadeIn>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: <Video />, title: "Aulas Gravadas", desc: "Conteúdo profundo e estruturado." },
              { icon: <Headphones />, title: "Meditações Guiadas", desc: "Para alinhamento diário." },
              { icon: <Zap />, title: "Áudios de Reprogramação", desc: "Limpeza subconsciente." },
              { icon: <BookOpen />, title: "E-books Exclusivos", desc: "Material de apoio e estudo." },
              { icon: <Globe2 />, title: "Boletim Galáctico", desc: "Masterclass mensal de atualização." },
              { icon: <Compass />, title: "Cursos e Workshops", desc: "Aprofundamento em temas específicos." },
              { icon: <Users />, title: "Comunidade Ativa", desc: "Networking com mentes elevadas." },
              { icon: <Star />, title: "Mentoria Mensal", desc: "Encontros ao vivo com Sérgio Cristal Solar." }
            ].map((item, i) => (
              <FadeIn key={i} delay={i * 0.1}>
                <TiltCard className="h-full">
                  <div className="glass-panel p-8 rounded-3xl group hover:bg-white/5 transition-all h-full flex flex-col justify-center">
                    <div className="text-electric-blue mb-6 group-hover:scale-110 group-hover:text-gold transition-all duration-500">
                      {React.cloneElement(item.icon as React.ReactElement, { size: 40 })}
                    </div>
                    <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                    <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </TiltCard>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* 8. DIFERENCIAL & 9. RESULTADOS */}
      <section className="py-32 px-6 relative z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-electric-blue/5 to-transparent pointer-events-none"></div>
        <div className="max-w-5xl mx-auto text-center relative">
          <FadeIn className="mb-24">
            <h2 className="text-4xl md:text-6xl font-light leading-tight tracking-tight">
              "Isso não é só conteúdo.<br/>
              <span className="font-bold gold-gradient-text text-glow">É um sistema completo de ascensão."</span>
            </h2>
          </FadeIn>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-10">
            {['Clareza Absoluta', 'Energia Vital', 'Propósito de Alma', 'Expansão Contínua', 'Prosperidade Fluida', 'Consciência Elevada'].map((result, i) => (
              <FadeIn key={i} delay={i * 0.1} className="flex flex-col items-center group">
                <div className="w-20 h-20 rounded-full glass-panel flex items-center justify-center text-gold mb-6 group-hover:scale-110 group-hover:shadow-[0_0_30px_rgba(212,175,55,0.3)] transition-all duration-500">
                  <Sparkles size={30} className="group-hover:animate-spin-slow" />
                </div>
                <span className="text-xl font-medium tracking-wide">{result}</span>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* 11. OFERTA & 12. BOTÃO DE COMPRA */}
      <section id="oferta" className="py-32 px-6 z-10 relative">
        <div className="max-w-5xl mx-auto">
          <FadeIn>
            <div className="glass-panel p-8 md:p-16 rounded-[40px] relative overflow-hidden border-gold/30 shadow-[0_0_50px_rgba(212,175,55,0.1)]">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-gold via-[#F9F295] to-gold"></div>
              <div className="absolute -top-40 -right-40 w-96 h-96 bg-gold/10 rounded-full filter blur-[80px]"></div>
              
              <div className="text-center mb-16 relative z-10">
                <h2 className="text-5xl md:text-6xl font-bold mb-6 tracking-tight">O Portal Está Aberto</h2>
                <p className="text-2xl text-gray-300 font-light">Sua jornada de 12 meses rumo à maestria consciencial e prosperidade.</p>
              </div>

              <div className="grid md:grid-cols-2 gap-16 items-center relative z-10">
                <div>
                  <ul className="space-y-6 mb-8">
                    {[
                      'Acesso completo à plataforma',
                      'Novos conteúdos todos os meses',
                      'Mentoria ao vivo com Sérgio Cristal Solar',
                      'Acesso à Comunidade Exclusiva',
                      'Método Diamante Estelar'
                    ].map((item, i) => (
                      <li key={i} className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-full bg-gold/10 flex items-center justify-center shrink-0">
                          <CheckCircle2 className="text-gold" size={20} />
                        </div>
                        <span className="text-xl">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <TiltCard>
                  <div className="text-center p-10 rounded-[32px] bg-black/40 border border-white/10 backdrop-blur-md shadow-2xl">
                    <p className="text-gray-400 mb-3 line-through text-lg">de R$ 497</p>
                    <p className="text-sm text-gold font-bold uppercase tracking-widest mb-6">por apenas</p>
                    <div className="text-6xl font-bold mb-2 tracking-tighter text-white">
                      <span className="text-3xl align-top mr-2 font-medium">R$</span>
                      99,90
                    </div>
                    <p className="text-lg text-gray-300 font-medium mb-8">ou 12x de R$ 10,33</p>
                    <p className="text-lg text-gold font-medium mb-8 tracking-wider uppercase">Acesso Anual</p>
                    <MagneticButton href={CHECKOUT_LINK} onClick={handleCheckoutClick} target="_blank" rel="noopener noreferrer" className="btn-gold w-full py-5 rounded-2xl text-xl block mb-6 shadow-[0_0_20px_rgba(212,175,55,0.3)] text-black font-bold">
                      QUERO FAZER PARTE AGORA
                    </MagneticButton>
                    <p className="text-sm text-gray-500 flex items-center justify-center gap-2">
                      <ShieldCheck size={16} /> 7 Dias de Garantia Incondicional.
                    </p>
                  </div>
                </TiltCard>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* 13. GARANTIA & 14. QUEBRA DE OBJEÇÃO */}
      <section className="py-32 px-6 bg-black/40 z-10 relative">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-20">
            <FadeIn>
              <div className="flex items-start gap-8">
                <div className="w-20 h-20 rounded-full glass-panel flex items-center justify-center shrink-0 text-gold shadow-[0_0_20px_rgba(212,175,55,0.2)]">
                  <ShieldCheck size={40} />
                </div>
                <div>
                  <h3 className="text-3xl font-bold mb-6 tracking-tight">Garantia Incondicional</h3>
                  <p className="text-xl text-gray-400 leading-relaxed font-light">
                    Teste sem risco. Entre, explore o conteúdo, sinta a energia da comunidade. Se não fizer sentido para o seu momento, você pode cancelar sua assinatura facilmente.
                  </p>
                </div>
              </div>
            </FadeIn>

            <FadeIn delay={0.2}>
              <h3 className="text-3xl font-bold mb-8 tracking-tight">Ainda em dúvida?</h3>
              <div className="space-y-8">
                {[
                  { q: "Não tenho tempo", a: "O conteúdo é sob demanda. Você evolui no seu próprio ritmo." },
                  { q: "Já fiz outros cursos", a: "A Comunidade Cristal não é um curso, é um método estruturado de vivência e ascensão." },
                  { q: "Não sei se consigo", a: "Você terá acompanhamento contínuo e uma comunidade para te sustentar." }
                ].map((obj, i) => (
                  <div key={i} className="border-b border-white/10 pb-6 group">
                    <h4 className="text-xl font-semibold mb-3 text-electric-blue group-hover:text-gold transition-colors">{obj.q}</h4>
                    <p className="text-gray-400 text-lg font-light">{obj.a}</p>
                  </div>
                ))}
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* 15. CHAMADO FINAL */}
      <section className="py-40 px-6 text-center relative z-10 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-electric-blue/5 rounded-full filter blur-[150px] pointer-events-none"></div>
        
        <div className="max-w-4xl mx-auto relative z-10">
          <FadeIn>
            <h2 className="text-6xl md:text-8xl font-bold mb-10 tracking-tighter leading-[1.1]">
              A Matrix não vai te libertar.<br/>
              <span className="text-gray-400 text-5xl md:text-7xl font-light">Mas você pode sair dela.</span>
            </h2>
            <p className="text-3xl text-gold mb-16 font-medium tracking-wide">A decisão é sua.</p>
            <MagneticButton href={CHECKOUT_LINK} onClick={handleCheckoutClick} target="_blank" rel="noopener noreferrer" className="btn-gold inline-flex items-center justify-center gap-4 px-14 py-6 rounded-full text-2xl font-bold shadow-[0_0_40px_rgba(212,175,55,0.4)]">
              ACESSAR AGORA <ArrowRight size={28} />
            </MagneticButton>
          </FadeIn>
        </div>
      </section>

      <footer className="py-10 text-center border-t border-white/10 text-gray-500 text-sm relative z-10 bg-black/60">
        <p>© {new Date().getFullYear()} Comunidade Cristal. Todos os direitos reservados.</p>
      </footer>

      {/* STICKY CTA */}
      <AnimatePresence>
        {showStickyCTA && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="fixed bottom-6 left-0 right-0 px-4 z-50 flex justify-center pointer-events-none"
          >
            <div className="glass-panel p-2.5 rounded-full flex items-center gap-6 pointer-events-auto shadow-[0_20px_50px_rgba(0,0,0,0.5)] border-gold/40 bg-deep-blue/80">
              <span className="hidden sm:inline font-medium px-6 text-lg tracking-wide">Pronto para a Ascensão?</span>
              <button onClick={() => scrollToSection('oferta')} className="btn-gold px-10 py-4 rounded-full font-bold text-base whitespace-nowrap shadow-[0_0_20px_rgba(212,175,55,0.3)]">
                QUERO FAZER PARTE
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

