'use client';

import { BuildListWizard } from '@/components/shopping/BuildListWizard';

// Mock household ID - in real app, this would come from auth context
const MOCK_HOUSEHOLD_ID = 'household_123';

export default function BuildListPage() {
  return <BuildListWizard householdId={MOCK_HOUSEHOLD_ID} />;
}
