import { currentUser } from "@clerk/nextjs/server";
import { liveblocks } from "./liveblocks";

// Deliberately not a "use server" file: these must not be callable from the browser.

export const requireUser = async () => {
  const user = await currentUser();
  if (!user) throw new Error("You must be signed in");

  return { id: user.id, email: user.emailAddresses[0].emailAddress };
};

export const requireRoomAccess = async (
  roomId: string,
  { write }: { write: boolean }
) => {
  const { email } = await requireUser();
  const room = await liveblocks.getRoom(roomId);
  const access = room.usersAccesses[email] as string[] | undefined;

  if (!access || (write && !access.includes("room:write"))) {
    throw new Error("You do not have access to this document");
  }

  return room;
};
