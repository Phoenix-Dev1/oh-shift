import PageHeader from "../../components/PageHeader";
import TeamHours from "./components/TeamHours";

export default function HoursPage() {
  return (
    <>
      <PageHeader title="Hours" text="Planned hours for everyone on the team." />
      <TeamHours />
    </>
  );
}
