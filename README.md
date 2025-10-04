# Kitchen Helper App - Frontend CRUD Interface

A complete Next.js frontend for the Kitchen Helper app with full CRUD operations for Pantry, Recipes, and Shopping Lists.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Backend API running (see main README for setup)

### 1. Install Dependencies

```bash
# Install all dependencies
npm install

# Install additional shadcn/ui components if needed
npx shadcn-ui@latest add sonner
npx shadcn-ui@latest add vaul
npx shadcn-ui@latest add cmdk
npx shadcn-ui@latest add react-day-picker
```

### 2. Environment Setup

Create a `.env.local` file in the root directory:

```env
# API Base URL (adjust to your backend)
NEXT_PUBLIC_API_URL="http://localhost:3000"

# Supabase (if using)
NEXT_PUBLIC_SUPABASE_URL="your-supabase-project-url"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"
```

### 3. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## 📁 Frontend Structure

```
app/
├── pantry/
│   └── page.tsx                    # Pantry management page
├── recipes/
│   └── page.tsx                    # Recipe browsing page
├── shopping-lists/
│   ├── page.tsx                    # Shopping lists overview
│   ├── build/
│   │   └── page.tsx                # Build list wizard
│   └── [id]/
│       └── page.tsx                # Shopping list detail
├── layout.tsx                      # Root layout with Toaster
├── page.tsx                        # Home page
└── globals.css                     # Global styles

src/
├── components/
│   ├── ui/                         # shadcn/ui components
│   ├── pantry/
│   │   ├── PantryTable.tsx         # Pantry items table
│   │   └── PantryFormDrawer.tsx    # Add/edit pantry item
│   ├── recipes/
│   │   ├── RecipeCard.tsx          # Recipe card component
│   │   ├── RecipeGrid.tsx          # Recipe grid layout
│   │   └── RecipeEditor.tsx        # Recipe creation/editing
│   └── shopping/
│       └── BuildListWizard.tsx     # Shopping list generation
├── lib/
│   ├── api/                        # TanStack Query hooks
│   │   ├── pantry.ts
│   │   ├── recipes.ts
│   │   └── shopping.ts
│   ├── validation/                 # Zod schemas
│   │   ├── pantry.ts
│   │   ├── recipes.ts
│   │   └── shopping.ts
│   ├── units/
│   │   └── conversion.ts           # Unit conversion utilities
│   └── ui/
│       └── useDialogQuery.ts       # Dialog state management
```

## 🎨 Key Features

### Pantry Management
- **PantryTable**: Full-featured table with search, filtering, and sorting
- **PantryFormDrawer**: Add/edit items with ingredient selection and expiry tracking
- **Inline Actions**: Mark consumed, edit, delete with optimistic updates
- **Expiry Alerts**: Visual indicators for expiring and expired items

### Recipe System
- **RecipeGrid**: Card-based layout with cookability scoring
- **RecipeEditor**: Full recipe creation with dynamic ingredient management
- **Cookability Scoring**: Real-time calculation based on pantry availability
- **Cook Action**: Transactional cooking with shortage reporting

### Shopping Lists
- **BuildListWizard**: 3-step wizard for generating lists from recipes
- **Shopping List Detail**: Interactive list with purchase tracking
- **Progress Tracking**: Visual progress bars and completion statistics
- **Bulk Operations**: Update multiple items at once

### UI/UX Features
- **Responsive Design**: Mobile-first approach with desktop scaling
- **Accessibility**: Full keyboard navigation and ARIA labels
- **Loading States**: Skeleton loaders and progress indicators
- **Error Handling**: Comprehensive error boundaries and user feedback
- **Toast Notifications**: Success/error feedback with Sonner

## 🔧 API Integration

### TanStack Query Setup
All API calls use TanStack Query for caching, background updates, and optimistic UI:

```typescript
// Example: Pantry items with automatic refetching
const { data, isLoading, error } = usePantryItems({
  householdId: 'household_123',
  location: 'FRIDGE',
  search: 'milk'
});
```

### Optimistic Updates
Mutations include optimistic updates for immediate UI feedback:

```typescript
const updateMutation = useUpdatePantryItem();
// Automatically updates cache and shows toast
await updateMutation.mutateAsync({ id, quantity: 5 });
```

## 🎯 Component Architecture

### Form Management
All forms use `react-hook-form` with Zod validation:

```typescript
const form = useForm<PantryItemCreate>({
  resolver: zodResolver(PantryItemCreateSchema),
  defaultValues: { quantity: 1, unit: 'PIECE' }
});
```

### State Management
- **Server State**: TanStack Query for API data
- **Local State**: React hooks for UI state
- **Form State**: react-hook-form for form management
- **URL State**: Next.js router for navigation state

### Component Patterns
- **Compound Components**: Card, Table, Form with sub-components
- **Render Props**: Flexible component composition
- **Custom Hooks**: Reusable logic extraction
- **Error Boundaries**: Graceful error handling

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main

### Environment Variables for Production
```env
NEXT_PUBLIC_API_URL="https://your-api-domain.com"
NEXT_PUBLIC_SUPABASE_URL="your-supabase-url"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-supabase-key"
```

## 🧪 Testing

### Component Testing
```bash
# Run component tests
npm run test

# Run with coverage
npm run test:coverage
```

### E2E Testing
```bash
# Run Playwright tests
npm run test:e2e
```

## 📱 Mobile Experience

The app is fully responsive with:
- **Touch-friendly**: Large tap targets and swipe gestures
- **Mobile Navigation**: Collapsible menus and drawer patterns
- **Optimized Forms**: Mobile keyboard types and validation
- **Progressive Enhancement**: Works without JavaScript

## 🔒 Security

- **Input Validation**: All forms validated with Zod schemas
- **XSS Protection**: React's built-in XSS protection
- **CSRF Protection**: SameSite cookies and CSRF tokens
- **Content Security Policy**: Strict CSP headers

## 🎨 Customization

### Theming
The app uses CSS variables for theming. Customize in `globals.css`:

```css
:root {
  --primary: 221.2 83.2% 53.3%;
  --secondary: 210 40% 96%;
  /* ... other variables */
}
```

### Component Styling
All components use Tailwind CSS with consistent design tokens:

```typescript
<Button variant="outline" size="sm" className="w-full">
  Custom Button
</Button>
```

## 🐛 Troubleshooting

### Common Issues

1. **API Connection Errors**
   - Check `NEXT_PUBLIC_API_URL` environment variable
   - Verify backend is running and accessible
   - Check CORS settings on backend

2. **Component Import Errors**
   - Ensure all shadcn/ui components are installed
   - Check import paths in component files
   - Verify TypeScript configuration

3. **Form Validation Issues**
   - Check Zod schema definitions
   - Verify form field names match schema
   - Ensure proper error handling

### Getting Help

- Check the [Issues](https://github.com/your-repo/issues) page
- Review component documentation in `/src/components`
- Check API integration in `/src/lib/api`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.