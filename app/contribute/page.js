import Link from "next/link";
import ContributeForm from "../../components/ContributeForm";
import FormPage from "../../components/FormPage";
import { createClient } from "../../lib/supabase/server";

// Only logged-in users can reach the contribute form. This server component
// checks the session first: logged out visitors see a message and a link to
// the login page instead of the form. The form itself re-checks auth at
// submit time as a second line of defense.
export default async function ContributePage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;

  return (
    <FormPage
      titleKey="formPage.contributeTitle"
      leadKey="formPage.contributeLead"
      backHref="/"
      backLabelKey="formPage.backToArchive"
    >
      {user ? (
        <ContributeForm />
      ) : (
        <div className="notice notice-info">
          <p style={{ margin: "0 0 10px" }}>អ្នកត្រូវការចូលប្រើដើម្បីចូលរួមចំណែកធាតុ។</p>
          <Link href="/login" className="btn btn-primary btn-sm">ចូលប្រើ</Link>
        </div>
      )}
    </FormPage>
  );
}
