import getCurrentUser from "../../actions/getCurrentUser";
import PageHeader from "../../components/PageHeader";
import SettingsContent from "./SettingsContent";
import { redirect } from "next/navigation";

export default async function SettingsPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/api/auth/signout");
  }

  return (
    <>
      <PageHeader title="Settings" />
      <SettingsContent
        user={{
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
          businessDayStartHour: user.businessDayStartHour,
          city: user.city,
        }}
      />
    </>
  );
}
