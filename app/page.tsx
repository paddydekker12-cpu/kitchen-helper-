'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  ShoppingCart, 
  ChefHat, 
  Package, 
  ArrowRight,
  Users,
  Clock,
  Star
} from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="container mx-auto p-6 space-y-12">
      {/* Hero Section */}
      <div className="text-center space-y-6">
        <h1 className="text-4xl font-bold text-gray-900 sm:text-6xl">
          Kitchen Helper
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Manage your pantry, discover recipes, and generate smart shopping lists. 
          Reduce food waste and cook with confidence.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" asChild>
            <Link href="/pantry">
              <Package className="h-5 w-5 mr-2" />
              Manage Pantry
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/recipes">
              <ChefHat className="h-5 w-5 mr-2" />
              Browse Recipes
            </Link>
          </Button>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="text-center">
          <CardHeader>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Package className="h-6 w-6 text-blue-600" />
            </div>
            <CardTitle>Smart Pantry</CardTitle>
            <CardDescription>
              Track your inventory with expiry alerts and location-based organization
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="text-sm text-gray-600 space-y-2">
              <li>• Expiry date tracking</li>
              <li>• Location-based storage</li>
              <li>• Barcode scanning</li>
              <li>• Consumption logging</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardHeader>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <ChefHat className="h-6 w-6 text-green-600" />
            </div>
            <CardTitle>Recipe Management</CardTitle>
            <CardDescription>
              Create, share, and discover recipes with cookability scoring
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="text-sm text-gray-600 space-y-2">
              <li>• Cookability scoring</li>
              <li>• Public & private recipes</li>
              <li>• Ingredient tracking</li>
              <li>• Cooking instructions</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardHeader>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <ShoppingCart className="h-6 w-6 text-purple-600" />
            </div>
            <CardTitle>Smart Shopping</CardTitle>
            <CardDescription>
              Generate shopping lists from recipes with pantry gap analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="text-sm text-gray-600 space-y-2">
              <li>• Recipe-based generation</li>
              <li>• Unit conversion</li>
              <li>• Duplicate merging</li>
              <li>• Progress tracking</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="bg-gray-50 rounded-lg p-8">
        <h2 className="text-2xl font-bold text-center mb-8">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button variant="outline" className="h-20 flex-col" asChild>
            <Link href="/pantry">
              <Package className="h-6 w-6 mb-2" />
              Add Pantry Item
            </Link>
          </Button>
          <Button variant="outline" className="h-20 flex-col" asChild>
            <Link href="/recipes">
              <ChefHat className="h-6 w-6 mb-2" />
              Create Recipe
            </Link>
          </Button>
          <Button variant="outline" className="h-20 flex-col" asChild>
            <Link href="/shopping-lists/build">
              <ShoppingCart className="h-6 w-6 mb-2" />
              Build Shopping List
            </Link>
          </Button>
          <Button variant="outline" className="h-20 flex-col" asChild>
            <Link href="/shopping-lists">
              <Users className="h-6 w-6 mb-2" />
              View Lists
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
        <div>
          <div className="text-3xl font-bold text-blue-600 mb-2">0</div>
          <div className="text-gray-600">Pantry Items</div>
        </div>
        <div>
          <div className="text-3xl font-bold text-green-600 mb-2">0</div>
          <div className="text-gray-600">Recipes</div>
        </div>
        <div>
          <div className="text-3xl font-bold text-purple-600 mb-2">0</div>
          <div className="text-gray-600">Shopping Lists</div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="text-center bg-blue-50 rounded-lg p-8">
        <h2 className="text-2xl font-bold mb-4">Ready to get started?</h2>
        <p className="text-gray-600 mb-6">
          Start by adding items to your pantry or creating your first recipe
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" asChild>
            <Link href="/pantry">
              <Package className="h-5 w-5 mr-2" />
              Start with Pantry
              <ArrowRight className="h-5 w-5 ml-2" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/recipes">
              <ChefHat className="h-5 w-5 mr-2" />
              Browse Recipes
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
