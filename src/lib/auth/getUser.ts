import { NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export interface AuthenticatedUser {
  id: string;
  email?: string;
}

/**
 * Extract authenticated user from JWT token in request headers
 * Throws 401 if no valid token or user not found
 */
export async function getUser(request: NextRequest): Promise<AuthenticatedUser> {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('UNAUTHORIZED');
  }

  const token = authHeader.substring(7);
  
  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    
    if (error || !user) {
      throw new Error('UNAUTHORIZED');
    }

    return {
      id: user.id,
      email: user.email,
    };
  } catch (error) {
    throw new Error('UNAUTHORIZED');
  }
}

/**
 * Get user ID from request, throwing 401 if not authenticated
 */
export async function getUserId(request: NextRequest): Promise<string> {
  const user = await getUser(request);
  return user.id;
}
