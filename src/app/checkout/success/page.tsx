import { createAdminClient } from "@/lib/supabase/admin";
import { getSessionUser } from "@/lib/account-server";
import { verifyOrderStatusToken } from "@/lib/order-status-token";
import { palette } from "@/lib/brands";
import PaymentStatus from "./payment-status";

export const dynamic = "force-dynamic";
export const metadata = { referrer: "no-referrer" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// A success redirect is not proof of payment. Only a verified webhook updates
// payment_status; the page only reveals the result to an order owner/token holder.
export default async function CheckoutSuccessPage({ searchParams }: { searchParams: Promise<{ order?: string; t?: string }> }) {
  const { order, t } = await searchParams;
  const orderId = order && UUID.test(order) ? order : "";
  let orderNumber = "";
  let paid = false;
  let authorizedOrderId = "";
  let statusToken: string | null = null;

  if (orderId) {
    try {
      const admin = createAdminClient();
      const { data } = await admin
        .from("orders")
        .select("id,email,created_at,user_id,order_number,payment_status")
        .eq("id", orderId)
        .maybeSingle();

      if (data) {
        const tokenValid = verifyOrderStatusToken(
          { id: data.id, email: data.email, createdAt: data.created_at },
          t,
        );
        let ownerValid = false;
        if (data.user_id) {
          const user = await getSessionUser();
          ownerValid = user?.id === data.user_id;
        }

        if (tokenValid || ownerValid) {
          authorizedOrderId = data.id;
          statusToken = tokenValid ? t ?? null : null;
          orderNumber = data.order_number ?? "";
          paid = data.payment_status === "paid";
        }
      }
    } catch {
      // Fail closed. The verified webhook still updates and notifies the customer.
    }
  }

  return <main style={{background:palette.cream,color:palette.black}} className="min-h-screen flex items-center justify-center px-8">
    <PaymentStatus orderId={authorizedOrderId} statusToken={statusToken} initialOrderNumber={orderNumber} initiallyPaid={paid} />
  </main>;
}
