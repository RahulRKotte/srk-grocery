import AdminApp from "@/components/admin-app";
import { requireStoreOwner } from "@/app/store-owner";

export const dynamic = "force-dynamic";

export default async function Admin() {
  const owner = await requireStoreOwner("/admin");
  if (!owner) {
    return (
      <main className="access-denied">
        <p className="eyebrow">ప్రవేశం నిరాకరించబడింది</p>
        <h1>యజమానికి మాత్రమే</h1>
        <p>ఈ బిల్లులు మరియు ఆర్డర్లను దుకాణ యజమాని మాత్రమే చూడగలరు.</p>
        <a className="primary" href="/">కేటలాగ్‌కు తిరిగి వెళ్లండి</a>
      </main>
    );
  }
  return <AdminApp />;
}
