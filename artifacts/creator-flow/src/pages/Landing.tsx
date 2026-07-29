import React from "react";
import { Link } from "wouter";
import { Sparkles, ArrowRight, Zap, Play, Layers, Twitter, Instagram, Linkedin, Youtube, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      {/* Navbar */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg tracking-tight">CreatorFlow</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">How it Works</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-sm font-medium hover:text-primary transition-colors hidden sm:block">
              Log in
            </Link>
            <Button asChild className="rounded-full px-6">
              <Link href="/generate">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="pt-16">
        {/* Hero Section */}
        <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 px-6 overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
          
          <div className="max-w-4xl mx-auto text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8 border border-primary/20">
                <Sparkles className="w-4 h-4" />
                CreatorFlow AI 2.0 is live
              </span>
              <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-[1.1]">
                One idea.<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-300">
                  Every platform.
                </span>
              </h1>
              <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
                The premium AI engine for solo creators. Turn a single spark into YouTube scripts, viral tweets, LinkedIn insights, and Instagram hooks in seconds.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button size="lg" asChild className="rounded-full px-8 h-14 text-base w-full sm:w-auto">
                  <Link href="/generate">
                    Start Creating <ArrowRight className="w-5 h-5 ml-2" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="rounded-full px-8 h-14 text-base w-full sm:w-auto border-white/10 hover:bg-white/5">
                  View Demo <Play className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Platforms Strip */}
        <section className="border-y border-white/5 bg-white/[0.02] py-8">
          <div className="max-w-7xl mx-auto px-6 flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
            <Youtube className="w-8 h-8" />
            <Instagram className="w-8 h-8" />
            <Twitter className="w-8 h-8" />
            <Linkedin className="w-8 h-8" />
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-24 md:py-32 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="mb-16 md:mb-24">
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">A workflow that respects your craft.</h2>
              <p className="text-muted-foreground text-lg max-w-2xl">Stop jumping between ChatGPT tabs. CreatorFlow provides an integrated, platform-aware generation environment.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: Zap,
                  title: "Context-Aware Generation",
                  desc: "Our models know the difference between a LinkedIn thought-leadership post and a Twitter thread."
                },
                {
                  icon: Layers,
                  title: "Unified Dashboard",
                  desc: "Keep all your generated content in one place. Easily copy, edit, and export to your scheduling tools."
                },
                {
                  icon: Sparkles,
                  title: "Custom Tones",
                  desc: "Inject your own voice. From analytical and professional to provocative and punchy."
                }
              ].map((feat, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  className="p-8 rounded-2xl bg-card border border-white/5 hover:border-primary/50 transition-colors"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 text-primary">
                    <feat.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{feat.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feat.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Social Proof / Pricing CTA */}
        <section id="pricing" className="py-24 px-6 bg-primary/5">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">Ready to scale your output?</h2>
            <p className="text-xl text-muted-foreground mb-10">Join thousands of creators treating their content like a serious business.</p>
            
            <div className="p-8 md:p-12 rounded-3xl bg-card border border-primary/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px]" />
              
              <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="text-left">
                  <h3 className="text-2xl font-bold mb-2">Creator Pro</h3>
                  <p className="text-muted-foreground mb-6">Everything you need to dominate.</p>
                  <div className="flex items-baseline gap-2 mb-6">
                    <span className="text-4xl font-extrabold">$29</span>
                    <span className="text-muted-foreground">/month</span>
                  </div>
                  <ul className="space-y-3">
                    {["Unlimited Generations", "All 4 Platforms", "Custom Tone Profiles", "Priority Support"].map((item, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm font-medium">
                        <CheckCircle2 className="w-5 h-5 text-primary" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="w-full md:w-auto">
                  <Button size="lg" className="w-full md:w-[200px] h-14 rounded-xl text-lg font-semibold shadow-[0_0_40px_rgba(139,92,246,0.3)]">
                    <Link href="/generate">Start Free Trial</Link>
                  </Button>
                  <p className="text-xs text-muted-foreground mt-4 text-center">No credit card required for 7 days.</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-12 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <span className="font-bold tracking-tight">CreatorFlow</span>
          </div>
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} CreatorFlow AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
