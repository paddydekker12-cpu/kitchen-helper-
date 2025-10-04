import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface ExpiryAlertPayload {
  household_id: string;
  item_count: number;
  alert_level: 'expires_today' | 'expires_tomorrow' | 'expires_soon';
  items: Array<{
    id: string;
    name: string;
    expiry_date: string;
    days_until_expiry: number;
  }>;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Create Supabase client with service role key
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Get items expiring soon
    const { data: expiringItems, error: itemsError } = await supabase
      .from('pantry_items_expiring_soon')
      .select(`
        *,
        product:products(*)
      `)
      .order('expiry_date', { ascending: true })

    if (itemsError) {
      console.error('Error fetching expiring items:', itemsError)
      return new Response(
        JSON.stringify({ error: 'Failed to fetch expiring items' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    if (!expiringItems || expiringItems.length === 0) {
      console.log('No items expiring soon')
      return new Response(
        JSON.stringify({ message: 'No items expiring soon', notifications_created: 0 }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Group items by household
    const itemsByHousehold = expiringItems.reduce((acc, item) => {
      if (!acc[item.household_id]) {
        acc[item.household_id] = []
      }
      acc[item.household_id].push(item)
      return acc
    }, {} as Record<string, typeof expiringItems>)

    let totalNotificationsCreated = 0

    // Process each household
    for (const [householdId, items] of Object.entries(itemsByHousehold)) {
      // Get household members
      const { data: members, error: membersError } = await supabase
        .from('household_members')
        .select(`
          user_id,
          user:auth.users!inner(
            id,
            email,
            raw_user_meta_data
          )
        `)
        .eq('household_id', householdId)

      if (membersError) {
        console.error(`Error fetching members for household ${householdId}:`, membersError)
        continue
      }

      if (!members || members.length === 0) {
        console.log(`No members found for household ${householdId}`)
        continue
      }

      // Determine alert level based on most urgent item
      const mostUrgentItem = items.reduce((prev, current) => {
        const prevDays = prev.days_until_expiry || 999
        const currentDays = current.days_until_expiry || 999
        return currentDays < prevDays ? current : prev
      })

      let alertLevel: 'expires_today' | 'expires_tomorrow' | 'expires_soon'
      if (mostUrgentItem.days_until_expiry === 0) {
        alertLevel = 'expires_today'
      } else if (mostUrgentItem.days_until_expiry === 1) {
        alertLevel = 'expires_tomorrow'
      } else {
        alertLevel = 'expires_soon'
      }

      // Create payload for notifications
      const payload: ExpiryAlertPayload = {
        household_id: householdId,
        item_count: items.length,
        alert_level: alertLevel,
        items: items.map(item => ({
          id: item.id,
          name: item.product_name || item.custom_name || 'Unknown Item',
          expiry_date: item.expiry_date,
          days_until_expiry: item.days_until_expiry || 0,
        }))
      }

      // Create notifications for each member
      const notifications = members.map(member => ({
        user_id: member.user_id,
        household_id: householdId,
        type: 'expiry_alert',
        title: getAlertTitle(alertLevel, items.length),
        message: getAlertMessage(alertLevel, items.length, items),
        payload: payload,
      }))

      // Insert notifications
      const { error: notificationError } = await supabase
        .from('notifications')
        .insert(notifications)

      if (notificationError) {
        console.error(`Error creating notifications for household ${householdId}:`, notificationError)
        continue
      }

      totalNotificationsCreated += notifications.length
      console.log(`Created ${notifications.length} notifications for household ${householdId}`)

      // Optional: Send email notifications (if configured)
      await sendEmailNotifications(members, payload, supabase)
    }

    return new Response(
      JSON.stringify({
        message: 'Expiry alerts processed successfully',
        notifications_created: totalNotificationsCreated,
        households_processed: Object.keys(itemsByHousehold).length,
        items_processed: expiringItems.length,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error processing expiry alerts:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

function getAlertTitle(alertLevel: string, itemCount: number): string {
  switch (alertLevel) {
    case 'expires_today':
      return itemCount === 1 ? 'Item Expires Today!' : 'Items Expire Today!'
    case 'expires_tomorrow':
      return itemCount === 1 ? 'Item Expires Tomorrow' : 'Items Expire Tomorrow'
    case 'expires_soon':
      return itemCount === 1 ? 'Item Expiring Soon' : 'Items Expiring Soon'
    default:
      return 'Pantry Alert'
  }
}

function getAlertMessage(alertLevel: string, itemCount: number, items: any[]): string {
  const itemNames = items.slice(0, 3).map(item => 
    item.product_name || item.custom_name || 'Unknown Item'
  ).join(', ')
  
  const moreItems = itemCount > 3 ? ` and ${itemCount - 3} more` : ''
  
  switch (alertLevel) {
    case 'expires_today':
      return `Your pantry items expire today: ${itemNames}${moreItems}. Use them soon!`
    case 'expires_tomorrow':
      return `Your pantry items expire tomorrow: ${itemNames}${moreItems}. Plan to use them!`
    case 'expires_soon':
      return `Your pantry items expire within 3 days: ${itemNames}${moreItems}. Check your pantry!`
    default:
      return `You have ${itemCount} items expiring soon in your pantry.`
  }
}

async function sendEmailNotifications(members: any[], payload: ExpiryAlertPayload, supabase: any) {
  // This is a placeholder for email notifications
  // In a real implementation, you would integrate with an email service like:
  // - Supabase Edge Functions with Resend
  // - SendGrid
  // - AWS SES
  // - etc.
  
  console.log(`Would send email notifications to ${members.length} members for household ${payload.household_id}`)
  
  // Example implementation with Resend (uncomment and configure):
  /*
  const resendApiKey = Deno.env.get('RESEND_API_KEY')
  if (!resendApiKey) {
    console.log('No Resend API key configured, skipping email notifications')
    return
  }

  for (const member of members) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'Kitchen Helper <alerts@yourdomain.com>',
          to: [member.user.email],
          subject: getAlertTitle(payload.alert_level, payload.item_count),
          html: generateEmailHTML(payload, member.user),
        }),
      })

      if (!response.ok) {
        console.error(`Failed to send email to ${member.user.email}:`, await response.text())
      } else {
        console.log(`Email sent to ${member.user.email}`)
      }
    } catch (error) {
      console.error(`Error sending email to ${member.user.email}:`, error)
    }
  }
  */
}

function generateEmailHTML(payload: ExpiryAlertPayload, user: any): string {
  return `
    <html>
      <body>
        <h2>Pantry Alert: Items Expiring Soon</h2>
        <p>Hello ${user.raw_user_meta_data?.full_name || user.email},</p>
        <p>You have ${payload.item_count} items expiring soon in your pantry:</p>
        <ul>
          ${payload.items.map(item => 
            `<li>${item.name} - Expires in ${item.days_until_expiry} days</li>`
          ).join('')}
        </ul>
        <p>Don't let them go to waste! Plan your meals around these items.</p>
        <p>Best regards,<br>Kitchen Helper</p>
      </body>
    </html>
  `
}
