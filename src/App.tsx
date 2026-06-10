import React, { useState, useEffect } from "react";
import { Search, MapPin, Briefcase, User as UserIcon, Star, ArrowRight, Shield, CheckCircle2, Menu, X, Facebook, Twitter, Instagram, Mail, Phone, Lock, Eye, EyeOff, Smartphone, Calendar, Award } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AuthProvider, useAuth } from "./lib/AuthContext";
import { signInWithGoogle, logOut, auth } from "./lib/firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPhoneNumber, RecaptchaVerifier } from "firebase/auth";
import { CATEGORIES } from "./types";

function AuthModal({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const [mode, setMode] = useState<'login' | 'signup' | 'phone'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [verificationId, setVerificationId] = useState<any>(null);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      onOpenChange(false);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handlePhoneSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (!verificationId) {
        const recaptcha = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible'
        });
        const result = await signInWithPhoneNumber(auth, phone, recaptcha);
        setVerificationId(result);
      } else {
        await verificationId.confirm(otp);
        onOpenChange(false);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-natural-cream border-natural-stone overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-3xl font-serif text-center text-natural-ink">
            {mode === 'login' ? 'Welcome Back' : mode === 'signup' ? 'Create Account' : 'Phone Sign In'}
          </DialogTitle>
          <DialogDescription className="text-center text-natural-charcoal">
            {mode === 'phone' ? 'Enter your phone number to receive a secure code.' : 'Connect with your local community today.'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-4">
          {error && <p className="text-xs text-red-500 bg-red-50 p-3 rounded-lg border border-red-100">{error}</p>}
          
          {mode === 'phone' ? (
            <form onSubmit={handlePhoneSignIn} className="space-y-4">
              {!verificationId ? (
                <div className="space-y-2">
                  <Input 
                    type="tel" 
                    placeholder="+1 (555) 000-0000" 
                    value={phone} 
                    onChange={e => setPhone(e.target.value)}
                    className="bg-white border-natural-stone rounded-xl"
                  />
                  <div id="recaptcha-container" />
                  <Button type="submit" className="w-full bg-natural-moss">Send OTP</Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Input 
                    type="text" 
                    placeholder="6-digit OTP" 
                    value={otp} 
                    onChange={e => setOtp(e.target.value)}
                    className="bg-white border-natural-stone rounded-xl"
                  />
                  <Button type="submit" className="w-full bg-natural-moss">Verify & Sign In</Button>
                </div>
              )}
            </form>
          ) : (
            <form onSubmit={handleEmailAuth} className="space-y-4">
              <div className="space-y-2">
                <Input 
                  type="email" 
                  placeholder="Email address" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)}
                  className="bg-white border-natural-stone rounded-xl"
                  required
                />
                <div className="relative">
                  <Input 
                    type={showPassword ? "text" : "password"} 
                    placeholder="Password" 
                    value={password} 
                    onChange={e => setPassword(e.target.value)}
                    className="bg-white border-natural-stone rounded-xl pr-10"
                    required
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-natural-clay"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <Button type="submit" className="w-full bg-natural-moss">
                {mode === 'login' ? 'Sign In' : 'Sign Up'}
              </Button>
            </form>
          )}

          <div className="relative my-2">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-natural-stone" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-natural-cream px-2 text-natural-clay">Or continue with</span></div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button 
              variant="outline" 
              className="border-natural-stone bg-white hover:bg-natural-sand flex gap-2"
              onClick={() => signInWithGoogle()}
            >
              <img src="https://www.google.com/favicon.ico" alt="Google" className="h-4 w-4" />
              Google
            </Button>
            <Button 
              variant="outline" 
              className="border-natural-stone bg-white hover:bg-natural-sand flex gap-2"
              onClick={() => setMode(mode === 'phone' ? 'login' : 'phone')}
            >
              <Smartphone size={16} />
              {mode === 'phone' ? 'Email' : 'Phone'}
            </Button>
          </div>

          <p className="text-center text-xs text-natural-charcoal mt-2">
            {mode === 'login' ? "Don't have an account?" : "Already have an account?"}{' '}
            <button 
              onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
              className="text-natural-moss font-bold underline underline-offset-4"
            >
              {mode === 'login' ? 'Sign Up' : 'Log In'}
            </button>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function OnboardingModal() {
  const { user, profile, createProfile } = useAuth();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<'USER' | 'PROVIDER' | null>(null);
  const [formData, setFormData] = useState({
    category: '',
    area: '',
    experience: '',
    availability: '',
    hourlyRate: 0,
    bio: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Verification "state"
  const [wantsVerification, setWantsVerification] = useState(false);

  const isOpen = !!user && !profile;

  const handleComplete = async () => {
    setIsSubmitting(true);
    try {
      await createProfile(role!, role === 'PROVIDER' ? formData : undefined);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen}>
      <DialogContent className="sm:max-w-lg bg-natural-cream border-natural-stone p-0 overflow-hidden">
        <div className="h-2 w-full bg-natural-sand">
          <motion.div 
            className="h-full bg-natural-moss" 
            initial={{ width: 0 }}
            animate={{ width: `${(step / 3) * 100}%` }}
          />
        </div>
        
        <div className="p-8">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center space-y-2">
                  <h2 className="text-3xl font-serif text-natural-ink italic">How will you use LocalLink?</h2>
                  <p className="text-natural-charcoal">Choose your path in our community.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button 
                    onClick={() => setRole('USER')}
                    className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center gap-4 ${role === 'USER' ? 'border-natural-moss bg-white shadow-xl shadow-natural-moss/10' : 'border-natural-stone bg-natural-sand/30 hover:border-natural-clay'}`}
                  >
                    <div className="h-14 w-14 rounded-full bg-natural-sand flex items-center justify-center text-natural-moss"><Search /></div>
                    <div className="text-center">
                      <p className="font-bold text-natural-ink">I Need Help</p>
                      <p className="text-xs text-natural-clay mt-1">Find local experts</p>
                    </div>
                  </button>
                  <button 
                    onClick={() => setRole('PROVIDER')}
                    className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center gap-4 ${role === 'PROVIDER' ? 'border-natural-moss bg-white shadow-xl shadow-natural-moss/10' : 'border-natural-stone bg-natural-sand/30 hover:border-natural-clay'}`}
                  >
                    <div className="h-14 w-14 rounded-full bg-natural-sand flex items-center justify-center text-natural-moss"><Award /></div>
                    <div className="text-center">
                      <p className="font-bold text-natural-ink">I'm a Provider</p>
                      <p className="text-xs text-natural-clay mt-1">Offer my local skills</p>
                    </div>
                  </button>
                </div>
                <Button 
                  disabled={!role} 
                  onClick={() => role === 'USER' ? handleComplete() : setStep(2)}
                  className="w-full h-14 rounded-2xl bg-natural-moss shadow-lg"
                >
                  {role === 'USER' ? "Join Community" : "Continue"}
                </Button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center space-y-2">
                  <h2 className="text-3xl font-serif text-natural-ink italic">Tell us about your services</h2>
                  <p className="text-natural-charcoal">Help neighbors find you easily.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-natural-clay">Category</label>
                    <Select onValueChange={(val) => setFormData({...formData, category: val})}>
                      <SelectTrigger className="bg-white border-natural-stone rounded-xl">
                        <SelectValue placeholder="What do you do?" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-natural-clay">Area</label>
                    <Input 
                      placeholder="e.g. Highlands" 
                      className="bg-white border-natural-stone rounded-xl"
                      value={formData.area}
                      onChange={e => setFormData({...formData, area: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-natural-clay">Experience</label>
                    <Input 
                      placeholder="e.g. 5 Years" 
                      className="bg-white border-natural-stone rounded-xl"
                      value={formData.experience}
                      onChange={e => setFormData({...formData, experience: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-natural-clay">Availability</label>
                    <Input 
                      placeholder="e.g. Weekends" 
                      className="bg-white border-natural-stone rounded-xl"
                      value={formData.availability}
                      onChange={e => setFormData({...formData, availability: e.target.value})}
                    />
                  </div>
                </div>
                <div className="flex gap-4">
                  <Button variant="ghost" onClick={() => setStep(1)} className="flex-1">Back</Button>
                  <Button 
                    onClick={() => setStep(3)} 
                    className="flex-[2] bg-natural-moss rounded-2xl h-14"
                  >
                    Next Step
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div className="text-center space-y-2">
                  <h2 className="text-3xl font-serif text-natural-ink italic">Trust & Verification</h2>
                  <p className="text-natural-charcoal">Stand out with a verified community badge.</p>
                </div>
                
                <Card className={`border-2 transition-all overflow-hidden ${wantsVerification ? 'border-natural-moss bg-white shadow-xl' : 'border-natural-stone bg-natural-sand/20'}`}>
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                         <div className="h-10 w-10 rounded-full bg-natural-sand flex items-center justify-center text-natural-moss"><Award /></div>
                         <div>
                            <p className="font-bold text-natural-ink">Pro Verification</p>
                            <p className="text-[10px] uppercase text-natural-clay font-bold tracking-widest">Premium Feature</p>
                         </div>
                      </div>
                      <Badge className="bg-natural-moss">Annual Plan</Badge>
                    </div>
                    <ul className="text-xs space-y-2 text-natural-charcoal font-medium">
                      <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-natural-moss" /> Verified Badge on Profile</li>
                      <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-natural-moss" /> Priority in search results</li>
                      <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-natural-moss" /> Community Insurance coverage</li>
                    </ul>
                    <div className="pt-2">
                       <p className="text-[10px] text-center text-natural-clay font-bold mb-3 italic">Upgrade for $29/year to build neighborhood trust</p>
                       <Button 
                         variant={wantsVerification ? "outline" : "default"} 
                         className={`w-full ${wantsVerification ? 'border-natural-moss text-natural-moss hover:bg-natural-sand' : 'bg-natural-moss'}`}
                         onClick={() => setWantsVerification(!wantsVerification)}
                       >
                         {wantsVerification ? "Verification Requested" : "Join Pro Verification"}
                       </Button>
                    </div>
                  </CardContent>
                </Card>

                <div className="flex gap-4">
                  <Button variant="ghost" onClick={() => setStep(2)} className="flex-1">Back</Button>
                  <Button 
                    disabled={isSubmitting}
                    onClick={handleComplete} 
                    className="flex-[2] bg-natural-moss rounded-2xl h-14 shadow-xl"
                  >
                    {isSubmitting ? "Saving Profile..." : "Complete Setup"}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Navbar() {
  const { user, profile } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  return (
    <nav id="top-nav" className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-natural-moss text-white shadow-lg shadow-natural-stone">
            <Briefcase className="h-6 w-6" />
          </div>
          <span className="text-xl font-bold tracking-tight text-natural-ink font-serif italic">LocalLink</span>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-natural-charcoal">
          <a href="#services" className="hover:text-natural-moss transition-colors">Find Services</a>
          <a href="#providers" className="hover:text-natural-moss transition-colors">Become a Provider</a>
          <a href="#how-it-works" className="hover:text-natural-moss transition-colors">How it Works</a>
        </div>

        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex flex-col items-end">
                <span className="text-sm font-semibold text-natural-ink">{user.displayName || user.email || user.phoneNumber}</span>
                <Badge variant="outline" className="text-[10px] uppercase border-natural-stone text-natural-clay font-bold tracking-widest">{profile?.role || "Pending"}</Badge>
              </div>
              <Avatar className="h-9 w-9 border border-natural-stone shadow-sm">
                <AvatarImage src={user.photoURL || ""} />
                <AvatarFallback className="bg-natural-sand text-natural-moss font-bold">{user.displayName?.[0] || user.email?.[0] || <UserIcon size={16}/>}</AvatarFallback>
              </Avatar>
              <Button variant="ghost" size="sm" className="text-natural-charcoal hover:text-natural-moss font-bold text-xs uppercase tracking-widest" onClick={() => logOut()}>Sign Out</Button>
            </div>
          ) : (
            <Button 
              className="bg-natural-moss hover:bg-natural-moss/90 text-white rounded-full px-6 font-bold tracking-wide"
              onClick={() => setAuthModalOpen(true)}
            >
              Join LocalLink
            </Button>
          )}
        </div>

        {/* Mobile menu button */}
        <button className="md:hidden p-2 text-natural-moss" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t bg-white px-6 py-8"
          >
            <div className="flex flex-col gap-6">
              <a href="#services" className="text-xl font-serif italic text-natural-ink" onClick={() => setIsMobileMenuOpen(false)}>Find Services</a>
              <a href="#providers" className="text-xl font-serif italic text-natural-ink" onClick={() => setIsMobileMenuOpen(false)}>Become a Provider</a>
              <a href="#how-it-works" className="text-xl font-serif italic text-natural-ink" onClick={() => setIsMobileMenuOpen(false)}>How it Works</a>
              <hr className="border-natural-stone" />
              {!user && (
                <Button className="w-full bg-natural-moss h-12 rounded-xl text-lg" onClick={() => { setAuthModalOpen(true); setIsMobileMenuOpen(false); }}>Sign In</Button>
              )}
              {user && (
                <Button variant="outline" className="w-full h-12 border-natural-stone rounded-xl" onClick={() => { logOut(); setIsMobileMenuOpen(false); }}>Sign Out</Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-natural-cream py-12">
      {/* Background Images Layer */}
      <div className="absolute inset-0 z-0">
        <motion.div 
          animate={{ scale: [1, 1.05, 1], opacity: [0.1, 0.15, 0.1] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1621905251918-48416bd8575a?q=80&w=2000')] bg-cover bg-center grayscale opacity-10" 
        />
        <div className="absolute inset-0 bg-gradient-to-b from-natural-cream via-natural-cream/80 to-natural-cream" />
      </div>

      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="mb-8 inline-block py-2 px-6 bg-natural-sand text-natural-moss text-[10px] font-bold uppercase tracking-[0.3em] rounded-full border border-natural-stone/50">Community Verified Expertise</span>
            <h1 className="max-w-5xl text-6xl font-serif leading-[1.05] text-natural-ink sm:text-8xl">
              Elevate your home,<br />
              <span className="text-natural-clay italic">with local heart.</span>
            </h1>
            <p className="mx-auto mt-10 max-w-2xl text-xl text-natural-charcoal sm:text-2xl leading-relaxed italic opacity-80">
              Personalized service from your own neighbors. Transparent, secure, and community-first.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-16 w-full max-w-4xl"
          >
            <div className="flex flex-col gap-0 rounded-[2.5rem] border border-natural-stone/50 bg-white shadow-2xl sm:flex-row shadow-natural-clay/20 overflow-hidden">
              <div className="flex flex-[1.5] items-center gap-4 px-8 py-6">
                <Search className="h-6 w-6 text-natural-clay" />
                <Input
                  className="border-none bg-transparent p-0 text-xl focus-visible:ring-0 placeholder:text-natural-clay/30 font-serif italic"
                  placeholder="What service do you need?"
                />
              </div>
              <div className="hidden h-10 w-px bg-natural-stone self-center sm:block" />
              <div className="flex flex-1 items-center gap-4 px-8 py-6">
                <MapPin className="h-6 w-6 text-natural-clay" />
                <Input
                  className="border-none bg-transparent p-0 text-xl focus-visible:ring-0 placeholder:text-natural-clay/30 font-serif italic"
                  placeholder="Your street"
                />
              </div>
              <Button className="m-2 rounded-[1.8rem] px-10 bg-natural-moss hover:bg-natural-moss/90 text-lg h-auto py-5 shadow-inner">
                Find Expert
              </Button>
            </div>
            
            <div className="mt-12 flex flex-wrap justify-center gap-8 text-[11px] font-bold uppercase tracking-widest text-natural-clay items-center">
              <span className="opacity-40">Trusted Pros for:</span>
              <button className="border-b border-natural-stone pb-1 hover:text-natural-moss transition-all hover:border-natural-moss">Electricians</button>
              <button className="border-b border-natural-stone pb-1 hover:text-natural-moss transition-all hover:border-natural-moss">Landscapers</button>
              <button className="border-b border-natural-stone pb-1 hover:text-natural-moss transition-all hover:border-natural-moss">Beauticians</button>
              <button className="border-b border-natural-stone pb-1 hover:text-natural-moss transition-all hover:border-natural-moss">Wellness</button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function CategoryGrid() {
  const getEmoji = (cat: string) => {
    if (cat.includes("Driver")) return "🚗";
    if (cat.includes("Beautician") || cat.includes("Makeup")) return "💄";
    if (cat.includes("Technician") || cat.includes("Electrician")) return "🛠️";
    if (cat.includes("Trainer")) return "💪";
    if (cat.includes("Plumber")) return "🚰";
    if (cat.includes("Carpenter")) return "🪚";
    if (cat.includes("Cleaner")) return "🧹";
    return "💼";
  };

  return (
    <section id="services" className="bg-white py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-16 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end border-l-4 border-natural-moss pl-8">
          <div>
            <h2 className="text-4xl font-serif text-natural-ink">Explore Categories</h2>
            <p className="mt-4 text-lg text-natural-charcoal">Hand-picked professionals for your every need.</p>
          </div>
          <Button variant="outline" className="border-natural-stone text-natural-moss hover:bg-natural-sand group rounded-full">
            View All <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {CATEGORIES.slice(0, 12).map((category) => (
            <motion.button
              key={category}
              whileHover={{ y: -8 }}
              className="flex flex-col items-center rounded-3xl border border-natural-stone bg-white p-8 shadow-sm transition-all hover:shadow-xl hover:shadow-natural-clay/10"
            >
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-natural-cream text-3xl">
                {getEmoji(category)}
              </div>
              <span className="text-center text-xs font-bold uppercase tracking-widest text-natural-clay">{category}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}

function UserProviderToggleSection() {
  return (
    <section className="py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <Tabs defaultValue="user" className="w-full">
          <div className="mb-16 flex justify-center">
            <TabsList className="grid w-full max-w-md grid-cols-2 rounded-full h-16 p-1.5 bg-natural-sand border border-natural-stone">
              <TabsTrigger value="user" className="rounded-full text-base font-bold uppercase tracking-widest text-natural-clay data-[state=active]:bg-natural-moss data-[state=active]:text-white transition-all">Looking Help</TabsTrigger>
              <TabsTrigger value="provider" className="rounded-full text-base font-bold uppercase tracking-widest text-natural-clay data-[state=active]:bg-natural-moss data-[state=active]:text-white transition-all">I'm a Provider</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="user">
            <div className="grid gap-16 lg:grid-cols-2 items-center">
              <div>
                <h2 className="text-5xl font-serif text-natural-ink leading-tight">Get things done in <br/>3 simple steps</h2>
                <div className="mt-12 space-y-10">
                  <div className="flex gap-6 items-start">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-natural-moss text-white font-serif text-xl shadow-lg">1</div>
                    <div className="pt-2">
                      <h4 className="text-xl font-bold text-natural-ink italic">Select a Service</h4>
                      <p className="mt-3 text-natural-charcoal leading-relaxed">Browse through hundreds of vetted local professionals and technicians in your area.</p>
                    </div>
                  </div>
                  <div className="flex gap-6 items-start">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-natural-moss text-white font-serif text-xl shadow-lg">2</div>
                    <div className="pt-2">
                      <h4 className="text-xl font-bold text-natural-ink italic">Compare & Book</h4>
                      <p className="mt-3 text-natural-charcoal leading-relaxed">Review authentic community feedback, compare pricing, and schedule instantly.</p>
                    </div>
                  </div>
                  <div className="flex gap-6 items-start">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-natural-moss text-white font-serif text-xl shadow-lg">3</div>
                    <div className="pt-2">
                      <h4 className="text-xl font-bold text-natural-ink italic">Relax & Verify</h4>
                      <p className="mt-3 text-natural-charcoal leading-relaxed">Our expert arrives at your door. You only release payment when the work is complete.</p>
                    </div>
                  </div>
                </div>
                <Button className="mt-12 h-16 px-10 text-lg bg-natural-moss rounded-2xl shadow-xl shadow-natural-moss/20">Become a User Now</Button>
              </div>
              <div className="relative">
                <div className="aspect-[4/3] overflow-hidden rounded-[2rem] shadow-2xl border-4 border-white">
                  <img src="https://images.unsplash.com/photo-1581578731548-c64695cc6958?auto=format&fit=crop&q=80&w=800" alt="Booking service" className="h-full w-full object-cover grayscale-[20%] sepia-[10%]" />
                </div>
                <div className="absolute -bottom-8 -left-8 rounded-3xl bg-white p-8 shadow-2xl border border-natural-stone w-72">
                   <div className="flex items-center gap-4">
                     <div className="flex h-12 w-12 items-center justify-center rounded-full bg-natural-sand text-natural-moss">
                        <CheckCircle2 className="h-6 w-6" />
                     </div>
                     <div>
                       <p className="text-sm font-bold text-natural-ink">Job Completed</p>
                       <p className="text-xs text-natural-clay font-medium italic">Verified by Community</p>
                     </div>
                   </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="provider">
            <div className="grid gap-16 lg:grid-cols-2 items-center">
              <div className="order-2 lg:order-1">
                <div className="grid grid-cols-2 gap-6">
                   <Card className="border border-natural-stone bg-natural-sand/30 shadow-none rounded-[2rem]">
                     <CardContent className="p-8">
                       <h3 className="text-2xl font-serif text-natural-moss italic">Flexible</h3>
                       <p className="mt-3 text-sm text-natural-charcoal leading-relaxed">Take full control of your schedule and service area.</p>
                     </CardContent>
                   </Card>
                   <Card className="border border-natural-stone bg-white shadow-xl shadow-natural-clay/5 rounded-[2rem]">
                     <CardContent className="p-8">
                       <h3 className="text-2xl font-serif text-natural-clay italic">Secure</h3>
                       <p className="mt-3 text-sm text-natural-charcoal leading-relaxed">Guaranteed payments handled through our trust system.</p>
                     </CardContent>
                   </Card>
                   <Card className="border border-natural-stone bg-white shadow-xl shadow-natural-clay/5 rounded-[2rem]">
                     <CardContent className="p-8">
                       <h3 className="text-2xl font-serif text-natural-moss italic">Growth</h3>
                       <p className="mt-3 text-sm text-natural-charcoal leading-relaxed">Expand your local reputation with a verified profile.</p>
                     </CardContent>
                   </Card>
                   <Card className="border border-natural-stone bg-natural-sand/30 shadow-none rounded-[2rem]">
                     <CardContent className="p-8">
                       <h3 className="text-2xl font-serif text-natural-clay italic">Support</h3>
                       <p className="mt-3 text-sm text-natural-charcoal leading-relaxed">Dedicated regional team to help you succeed.</p>
                     </CardContent>
                   </Card>
                </div>
              </div>
              <div className="order-1 lg:order-2">
                <h2 className="text-5xl font-serif text-natural-ink leading-tight">Turn your skills <br/>into a legacy</h2>
                <p className="mt-8 text-xl text-natural-charcoal leading-relaxed">
                  Join a network of over 1,000 local professionals earning with LocalLink. 
                  Whether you're a specialist or a generalist, build Your brand today.
                </p>
                <div className="mt-10 space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="h-6 w-6 rounded-full bg-natural-moss flex items-center justify-center">
                      <CheckCircle2 className="h-4 w-4 text-white" />
                    </div>
                    <span className="font-bold text-natural-ink text-sm uppercase tracking-wide">Direct Weekly Payouts</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="h-6 w-6 rounded-full bg-natural-moss flex items-center justify-center">
                      <CheckCircle2 className="h-4 w-4 text-white" />
                    </div>
                    <span className="font-bold text-natural-ink text-sm uppercase tracking-wide">Liability Coverage Protection</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="h-6 w-6 rounded-full bg-natural-moss flex items-center justify-center">
                      <CheckCircle2 className="h-4 w-4 text-white" />
                    </div>
                    <span className="font-bold text-natural-ink text-sm uppercase tracking-wide">Community Referral Network</span>
                  </div>
                </div>
                <Button className="mt-12 h-16 px-10 text-lg bg-natural-moss rounded-2xl shadow-xl">Join as Professional</Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}

function TrustSection() {
  return (
    <section className="bg-natural-moss py-24 text-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-4">
           <div className="flex flex-col items-center text-center">
             <Shield className="mb-6 h-12 w-12 text-natural-clay" />
             <h3 className="text-xl font-serif italic">Background Checked</h3>
             <p className="mt-3 text-natural-cream/80 text-sm leading-relaxed">Every professional undergoes a rigorous identity and community verification.</p>
           </div>
           <div className="flex flex-col items-center text-center">
             <Star className="mb-6 h-12 w-12 text-natural-clay" />
             <h3 className="text-xl font-serif italic">Verified Excellence</h3>
             <p className="mt-3 text-natural-cream/80 text-sm leading-relaxed">Maintained by a high average rating and genuine local neighbors' reviews.</p>
           </div>
           <div className="flex flex-col items-center text-center">
             <CheckCircle2 className="mb-6 h-12 w-12 text-natural-clay" />
             <h3 className="text-xl font-serif italic">Trust Guarantee</h3>
             <p className="mt-3 text-natural-cream/80 text-sm leading-relaxed">Secure escrow payments. Your satisfaction is our primary community metric.</p>
           </div>
           <div className="flex flex-col items-center text-center">
             <Mail className="mb-6 h-12 w-12 text-natural-clay" />
             <h3 className="text-xl font-serif italic">Local Presence</h3>
             <p className="mt-3 text-natural-cream/80 text-sm leading-relaxed">A dedicated regional presence ready to support you 24 hours a day.</p>
           </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-natural-stone bg-white py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid gap-16 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-natural-moss text-white shadow-lg shadow-natural-stone">
                 <Briefcase className="h-6 w-6" />
              </div>
              <span className="text-2xl font-serif text-natural-ink italic">LocalLink</span>
            </div>
            <p className="mt-6 text-sm text-natural-charcoal leading-relaxed">
              The premier community marketplace for local talent. Connecting neighbors with skills to those with needs.
            </p>
            <div className="mt-8 flex gap-6 text-natural-clay">
              <Facebook className="h-6 w-6 hover:text-natural-moss transition-colors cursor-pointer" />
              <Twitter className="h-6 w-6 hover:text-natural-moss transition-colors cursor-pointer" />
              <Instagram className="h-6 w-6 hover:text-natural-moss transition-colors cursor-pointer" />
            </div>
          </div>
          
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-natural-ink">For Neighbors</h4>
            <ul className="mt-6 space-y-4 text-sm text-natural-charcoal font-medium">
              <li><a href="#" className="hover:text-natural-moss transition-colors">Find a Professional</a></li>
              <li><a href="#" className="hover:text-natural-moss transition-colors">Community Guidelines</a></li>
              <li><a href="#" className="hover:text-natural-moss transition-colors">Transparent Pricing</a></li>
              <li><a href="#" className="hover:text-natural-moss transition-colors">Trust & Safety</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-natural-ink">For Professionals</h4>
            <ul className="mt-6 space-y-4 text-sm text-natural-charcoal font-medium">
              <li><a href="#" className="hover:text-natural-moss transition-colors">Join as Provider</a></li>
              <li><a href="#" className="hover:text-natural-moss transition-colors">Professional Insurance</a></li>
              <li><a href="#" className="hover:text-natural-moss transition-colors">Digital Workshop</a></li>
              <li><a href="#" className="hover:text-natural-moss transition-colors">Regional Support</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-natural-ink">Community Care</h4>
            <ul className="mt-6 space-y-4 text-sm text-natural-charcoal font-medium">
              <li className="flex items-center gap-3 italic"><Mail className="h-4 w-4" /> care@locallink.com</li>
              <li className="flex items-center gap-3 italic"><Phone className="h-4 w-4" /> +1 (555) 242-LINK</li>
              <li className="flex items-center gap-3 italic"><MapPin className="h-4 w-4" /> 88 Moss Ave, Highlands</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-20 border-t border-natural-sand pt-10 flex flex-col md:flex-row justify-between items-center text-[10px] font-bold uppercase tracking-widest text-natural-clay">
          <p>© 2026 LOCALLINK SERVICES INC. ALL RIGHTS RESERVED.</p>
          <div className="mt-4 md:mt-0 flex gap-8">
            <span className="cursor-pointer hover:text-natural-moss">Privacy Policy</span>
            <span className="cursor-pointer hover:text-natural-moss">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FeaturedExperts() {
  const experts = [
    { name: "Marcus J.", category: "Carpenter", area: "Highlands", rating: 4.9, image: "https://images.unsplash.com/photo-1504148455328-c376907d081c?q=80&w=400&h=400&fit=crop" },
    { name: "Elena R.", category: "Technician", area: "Westwood", rating: 4.8, image: "https://images.unsplash.com/photo-1621905251918-48416bd8575a?q=80&w=400&h=400&fit=crop" },
    { name: "David K.", category: "Electrician", area: "Eastside", rating: 5.0, image: "https://images.unsplash.com/photo-1558444479-c8f027d499fe?q=80&w=400&h=400&fit=crop" },
    { name: "Sarah L.", category: "Wellness", area: "Bayside", rating: 4.9, image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?q=80&w=400&h=400&fit=crop" },
  ];

  return (
    <section className="py-24 bg-natural-sand/20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl font-serif text-natural-ink">Neighbors You Can Trust</h2>
          <p className="text-natural-charcoal max-w-xl mx-auto">Vetted professionals with a proven track record in your local community.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {experts.map((expert, i) => (
            <motion.div
              key={expert.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="group relative"
            >
              <div className="aspect-square overflow-hidden rounded-[2.5rem] border-4 border-white shadow-xl">
                 <img src={expert.image} alt={expert.name} className="h-full w-full object-cover transition-transform group-hover:scale-110" />
              </div>
              <div className="absolute bottom-2 left-2 right-2 bg-white/90 backdrop-blur-md p-5 rounded-[2rem] shadow-lg border border-natural-stone/50">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-serif italic font-bold text-natural-ink">{expert.name}</h4>
                    <p className="text-[10px] uppercase font-bold tracking-widest text-natural-clay">{expert.category} • {expert.area}</p>
                  </div>
                  <div className="flex items-center gap-1 text-natural-moss">
                    <Star size={12} fill="currentColor" />
                    <span className="text-xs font-bold">{expert.rating}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section className="relative h-[600px] flex items-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=2000" 
          alt="Skilled Worker" 
          className="h-full w-full object-cover grayscale opacity-20"
        />
        <div className="absolute inset-0 bg-natural-moss/90 backdrop-blur-[2px]" />
      </div>
      
      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
        <motion.div
           initial={{ opacity: 0, scale: 0.95 }}
           whileInView={{ opacity: 1, scale: 1 }}
           viewport={{ once: true }}
           className="max-w-3xl mx-auto space-y-8"
        >
          <h2 className="text-5xl sm:text-6xl font-serif italic">Ready to earn in your <br/>neighborhood?</h2>
          <p className="text-xl text-natural-cream/80 leading-relaxed italic">
            Join the community of trusted local professionals and turn your skills into a thriving local business.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Button className="h-16 px-10 rounded-2xl bg-white text-natural-moss hover:bg-natural-cream text-lg font-bold shadow-2xl">Start Earning Today</Button>
            <Button variant="outline" className="h-16 px-10 rounded-2xl border-white text-white hover:bg-white/10 text-lg font-bold">Contact Support</Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function MainApp() {
  const { user, profile } = useAuth();
  
  return (
    <div className="flex min-h-screen flex-col bg-white font-sans text-gray-950 antialiased">
      <Navbar />
      <main>
        <Hero />
        <CategoryGrid />
        <FeaturedExperts />
        <UserProviderToggleSection />
        <TrustSection />
        <CTASection />
      </main>
      <Footer />
      <OnboardingModal />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
