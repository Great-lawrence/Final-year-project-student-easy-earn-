import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { GraduationCap, CheckCircle, DollarSign, Users, ArrowRight } from 'lucide-react';

const Landing = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto flex items-center justify-between py-4 px-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <span className="font-heading text-xl font-bold text-foreground">TaskEarn</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="outline" size="sm">Login</Button>
            </Link>
            <Link to="/register">
              <Button size="sm">Register</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="gradient-hero text-primary-foreground py-24 px-4">
        <div className="container mx-auto text-center max-w-3xl">
          <h1 className="font-heading text-4xl md:text-5xl font-bold mb-6 leading-tight">
            Student Task & Earnings Platform
          </h1>
          <p className="text-lg md:text-xl opacity-90 mb-10 leading-relaxed">
            Complete digital tasks, build your skills, and earn rewards. A platform designed for university students to learn and earn.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button size="lg" className="bg-primary-foreground text-foreground hover:bg-primary-foreground/90 font-semibold px-8">
                Get Started <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 px-8">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-5xl">
          <h2 className="font-heading text-3xl font-bold text-center mb-12 text-foreground">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: CheckCircle, title: 'Browse Tasks', desc: 'Find available digital tasks matching your skills and interests.' },
              { icon: Users, title: 'Submit Work', desc: 'Complete tasks and submit your work for admin review and approval.' },
              { icon: DollarSign, title: 'Earn Rewards', desc: 'Get rewarded for your approved submissions. Track your earnings.' },
            ].map((f, i) => (
              <div key={i} className="bg-card rounded-xl p-8 shadow-card border border-border text-center hover:shadow-elevated transition-shadow">
                <div className="w-14 h-14 rounded-xl bg-accent flex items-center justify-center mx-auto mb-5">
                  <f.icon className="h-7 w-7 text-accent-foreground" />
                </div>
                <h3 className="font-heading text-lg font-semibold mb-3 text-card-foreground">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-4">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>© 2026 Student Task & Earnings Platform — Final Year Project</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
