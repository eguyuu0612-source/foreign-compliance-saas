import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-05-27.dahlia",
});

// Supabaseのサービスロールキーでアクセス（RLSをバイパスしてDBを更新）
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature")!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    return NextResponse.json({ message: "Webhook署名エラー" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      // 決済完了: プランをbasicに更新
      const session = event.data.object as Stripe.Checkout.Session;
      const companyId = session.metadata?.company_id;
      if (companyId) {
        await supabaseAdmin
          .from("companies")
          .update({
            plan: "basic",
            stripe_customer_id: session.customer as string,
            stripe_subscription_id: session.subscription as string,
          })
          .eq("id", companyId);
      }
      break;
    }

    case "customer.subscription.deleted": {
      // サブスクリプション解約: プランをtrialに戻す
      const subscription = event.data.object as Stripe.Subscription;
      await supabaseAdmin
        .from("companies")
        .update({ plan: "trial" })
        .eq("stripe_subscription_id", subscription.id);
      break;
    }

    case "invoice.payment_failed": {
      // 決済失敗: ログのみ（必要に応じてメール通知など追加）
      console.warn("決済失敗:", event.data.object);
      break;
    }
  }

  return NextResponse.json({ received: true });
}
