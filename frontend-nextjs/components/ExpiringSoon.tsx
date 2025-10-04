'use client';

import { PantryItem, getDaysUntilExpiry, getExpiryStatus, getExpiryColor, getExpiringItems } from '@/lib/data';
import { AlertTriangle, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

interface ExpiringSoonProps {
  pantryItems: PantryItem[];
}

export default function ExpiringSoon({ pantryItems }: ExpiringSoonProps) {
  const expiringItems = getExpiringItems(pantryItems);
  const urgentCount = expiringItems.filter(item => getDaysUntilExpiry(item.expiryDate) <= 1).length;

  if (expiringItems.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <CardTitle className="text-xl">All Good!</CardTitle>
              <p className="text-dark-300">No items expiring soon</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-dark-400">
            Your pantry is well-stocked with fresh items. Keep up the great work!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              urgentCount > 0 ? 'bg-red-500/20' : 'bg-yellow-500/20'
            }`}>
              <AlertTriangle className={`w-6 h-6 ${
                urgentCount > 0 ? 'text-red-400' : 'text-yellow-400'
              }`} />
            </div>
            <div>
              <CardTitle className="text-xl">Expiring Soon</CardTitle>
              <p className="text-dark-300">
                {urgentCount > 0 ? `${urgentCount} urgent, ` : ''}
                {expiringItems.length} total items
              </p>
            </div>
          </div>
          <Link 
            href="/pantry"
            className="text-brand-green hover:text-green-400 text-sm font-medium transition-colors"
          >
            View All
          </Link>
        </div>
      </CardHeader>
      <CardContent>

        <div className="space-y-4">
          {expiringItems.slice(0, 3).map((item) => {
            const daysUntilExpiry = getDaysUntilExpiry(item.expiryDate);
            const status = getExpiryStatus(daysUntilExpiry);
            const colorClass = getExpiryColor(status);
            
            return (
              <div key={item.id} className="flex items-center space-x-4 p-4 bg-dark-700 rounded-xl">
                {item.imageUrl && (
                  <img 
                    src={item.imageUrl} 
                    alt={item.name}
                    className="w-12 h-12 rounded-xl object-cover"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium truncate">{item.name}</p>
                  <p className="text-dark-400 text-sm">
                    {item.quantity} {item.unit} • {item.category}
                  </p>
                </div>
                <div className={`text-sm font-medium ${colorClass}`}>
                  {daysUntilExpiry < 0 ? 'Expired' : 
                   daysUntilExpiry === 0 ? 'Today' : 
                   `${daysUntilExpiry}d left`}
                </div>
              </div>
            );
          })}
        </div>

        {expiringItems.length > 3 && (
          <div className="mt-6 pt-6 border-t border-dark-700">
            <Link 
              href="/pantry"
              className="text-brand-green hover:text-green-400 text-sm font-medium transition-colors"
            >
              +{expiringItems.length - 3} more items
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
