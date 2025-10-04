'use client';

import { Category } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

interface PantryGridProps {
  categories: Category[];
}

export default function PantryGrid({ categories }: PantryGridProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl">Pantry Categories</CardTitle>
          <Link 
            href="/pantry"
            className="text-brand-green hover:text-green-400 text-sm font-medium transition-colors"
          >
            View All
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/pantry?category=${category.id}`}
              className="card-hover group"
            >
              <div className="text-center">
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                  {category.icon}
                </div>
                <h3 className="font-medium text-white mb-2">{category.name}</h3>
                <p className="text-dark-400 text-sm">
                  {category.itemCount} {category.itemCount === 1 ? 'item' : 'items'}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
