
type PedestrianGender = "unknown" | "female" | "male";

type PedestrianOutcome = "injured" | "fatal";

export type PedestrianRecord = {
  id?: string;
  collision_id: string;
  outcome: PedestrianOutcome;
  age: string;
  gender: PedestrianGender;
};


