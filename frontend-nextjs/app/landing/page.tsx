'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, CheckCircle, Smartphone, ShoppingCart, ChefHat, Calendar } from 'lucide-react';

// Form validation schema
const waitlistSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

type WaitlistForm = z.infer<typeof waitlistSchema>;

export default function LandingPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<WaitlistForm>({
    resolver: zodResolver(waitlistSchema),
  });

  const onSubmit = async (data: WaitlistForm) => {
    setIsSubmitting(true);
    
    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: data.email,
          source: 'landing-page',
          metadata: {
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
          },
        }),
      });

      const result = await response.json();

      if (result.success) {
        setIsSubmitted(true);
        toast({
          title: "Welcome to the waitlist!",
          description: "We'll notify you when EcoFridge is ready.",
        });
        reset();
      } else {
        toast({
          title: "Oops!",
          description: result.error || "Something went wrong. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Waitlist signup error:', error);
      toast({
        title: "Network Error",
        description: "Please check your connection and try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <ChefHat className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-800">EcoFridge</span>
          </div>
          <Badge variant="outline" className="text-blue-600 border-blue-600">
            Coming Soon
          </Badge>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Column - Content */}
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-4xl lg:text-6xl font-bold text-slate-900 leading-tight">
                  Save food.{' '}
                  <span className="text-blue-600">Save money.</span>{' '}
                  Eat better.
                </h1>
                <p className="text-xl text-slate-600 leading-relaxed">
                  Transform your kitchen with smart pantry management that reduces waste, 
                  suggests recipes, and helps you shop smarter.
                </p>
              </div>

              {/* Email Signup Form */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-800">
                  Be the first to know when we launch
                </h3>
                
                {isSubmitted ? (
                  <div className="flex items-center space-x-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-green-800 font-medium">
                      Thanks! We'll be in touch soon.
                    </span>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit(onSubmit)} className="flex gap-3">
                    <div className="flex-1">
                      <Input
                        {...register('email')}
                        type="email"
                        placeholder="Enter your email address"
                        className="h-12 text-base"
                        disabled={isSubmitting}
                      />
                      {errors.email && (
                        <p className="mt-1 text-sm text-red-600">
                          {errors.email.message}
                        </p>
                      )}
                    </div>
                    <Button 
                      type="submit" 
                      size="lg"
                      disabled={isSubmitting}
                      className="h-12 px-8"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Joining...
                        </>
                      ) : (
                        'Join Waitlist'
                      )}
                    </Button>
                  </form>
                )}
                
                <p className="text-sm text-slate-500">
                  No spam, ever. Unsubscribe anytime.
                </p>
              </div>
            </div>

            {/* Right Column - Hero Image/Mock Cards */}
            <div className="relative">
              <div className="grid grid-cols-2 gap-4 transform rotate-3 hover:rotate-0 transition-transform duration-300">
                {/* Pantry Card */}
                <Card className="bg-white shadow-xl border-0">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2 mb-3">
                      <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                        <ChefHat className="w-4 h-4 text-green-600" />
                      </div>
                      <span className="font-semibold text-slate-800">Pantry</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-600">Milk</span>
                        <Badge variant="secondary" className="text-xs">
                          Expires in 2 days
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-600">Bread</span>
                        <Badge variant="secondary" className="text-xs">
                          Expires in 5 days
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-600">Apples</span>
                        <Badge variant="secondary" className="text-xs">
                          Fresh
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Shopping List Card */}
                <Card className="bg-white shadow-xl border-0 mt-8">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2 mb-3">
                      <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                        <ShoppingCart className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="font-semibold text-slate-800">Shopping</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <input type="checkbox" className="rounded" />
                        <span className="text-sm text-slate-600">Eggs</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input type="checkbox" className="rounded" />
                        <span className="text-sm text-slate-600">Cheese</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input type="checkbox" className="rounded" checked />
                        <span className="text-sm text-slate-400 line-through">Butter</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Recipe Card */}
                <Card className="bg-white shadow-xl border-0 -mt-4">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2 mb-3">
                      <div className="w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center">
                        <ChefHat className="w-4 h-4 text-orange-600" />
                      </div>
                      <span className="font-semibold text-slate-800">Recipes</span>
                    </div>
                    <div className="space-y-2">
                      <div className="text-sm font-medium text-slate-800">
                        Scrambled Eggs
                      </div>
                      <div className="text-xs text-slate-500">
                        Uses: Eggs, Butter, Milk
                      </div>
                      <Badge variant="outline" className="text-xs">
                        Ready to cook
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* Meal Plan Card */}
                <Card className="bg-white shadow-xl border-0 mt-4">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2 mb-3">
                      <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center">
                        <Calendar className="w-4 h-4 text-purple-600" />
                      </div>
                      <span className="font-semibold text-slate-800">Meal Plan</span>
                    </div>
                    <div className="space-y-2">
                      <div className="text-sm font-medium text-slate-800">
                        This Week
                      </div>
                      <div className="text-xs text-slate-500">
                        5 meals planned
                      </div>
                      <div className="text-xs text-green-600 font-medium">
                        Save $23 this week
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Floating elements for visual interest */}
              <div className="absolute -top-4 -right-4 w-20 h-20 bg-blue-200 rounded-full opacity-20 animate-pulse"></div>
              <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-green-200 rounded-full opacity-20 animate-pulse delay-1000"></div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-12 mt-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8 mb-8">
              <div>
                <div className="flex items-center space-x-2 mb-4">
                  <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center">
                    <ChefHat className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-lg font-bold text-white">EcoFridge</span>
                </div>
                <p className="text-sm text-slate-400">
                  Smart pantry management for the modern kitchen.
                </p>
              </div>
              
              <div>
                <h4 className="font-semibold text-white mb-3">Features</h4>
                <ul className="space-y-2 text-sm text-slate-400">
                  <li>Smart Pantry Tracking</li>
                  <li>Recipe Suggestions</li>
                  <li>Shopping Lists</li>
                  <li>Meal Planning</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-semibold text-white mb-3">Coming Soon</h4>
                <ul className="space-y-2 text-sm text-slate-400">
                  <li>Barcode Scanning</li>
                  <li>Expiry Alerts</li>
                  <li>Family Sharing</li>
                  <li>Mobile App</li>
                </ul>
              </div>
            </div>
            
            <div className="border-t border-slate-700 pt-6">
              <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
                <p className="text-sm text-slate-400">
                  © 2024 EcoFridge. All rights reserved.
                </p>
                <div className="flex space-x-6 text-sm">
                  <a href="#" className="text-slate-400 hover:text-white transition-colors">
                    Privacy Policy
                  </a>
                  <a href="#" className="text-slate-400 hover:text-white transition-colors">
                    Terms of Service
                  </a>
                  <a href="#" className="text-slate-400 hover:text-white transition-colors">
                    Contact
                  </a>
                </div>
              </div>
              
              {/* Privacy Disclaimer */}
              <div className="mt-4 p-4 bg-slate-800 rounded-lg">
                <h5 className="font-medium text-white mb-2">Privacy & Data Protection</h5>
                <p className="text-xs text-slate-400 leading-relaxed">
                  We respect your privacy and are committed to protecting your personal information. 
                  Your email address will only be used to notify you about EcoFridge updates and launch information. 
                  We will never share your information with third parties without your explicit consent. 
                  You can unsubscribe from our communications at any time. 
                  For more details, please review our Privacy Policy.
                </p>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
