import { Broadcast } from "@/components/live/session-stage";
import { DepartmentRoster } from "@/components/live/department-roster";

export default function Home() {
  return (
    <>
      <Broadcast />
      <DepartmentRoster />
    </>
  );
}
