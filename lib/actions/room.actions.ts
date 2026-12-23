"use server";
import { nanoid } from "nanoid";
import { liveblocks } from "../liveblocks";
import { requireRoomAccess, requireUser } from "../auth";
import { revalidatePath } from "next/cache";
import { getAccessType, parseStringify } from "../utils";
import { redirect } from "next/navigation";

export const createDocument = async ({
  userId,
  email,
}: CreateDocumentParams) => {
  const roomId = nanoid();

  try {
    const user = await requireUser();
    if (user.id !== userId || user.email !== email) {
      throw new Error("You can only create documents for yourself");
    }

    const metadata = {
      creatorId: userId,
      email,
      title: "Untitled",
    };

    const usersAccesses: RoomAccesses = {
      [email]: ["room:write"],
    };

    const room = await liveblocks.createRoom(roomId, {
      metadata,
      usersAccesses,
      defaultAccesses: [],
    });

    revalidatePath("/");

    return parseStringify(room);
  } catch (error) {
    console.log(`Error happened while creating a room: ${error}`);
  }
};

export const getDocument = async ({ roomId }: { roomId: string }) => {
  try {
    const room = await requireRoomAccess(roomId, { write: false });

    return parseStringify(room);
  } catch (error) {
    console.log(`Error happed while getting a room ${error}`);
  }
};

export const updateDocument = async (roomId: string, title: string) => {
  try {
    await requireRoomAccess(roomId, { write: true });

    const updatedRoom = await liveblocks.updateRoom(roomId, {
      metadata: {
        title,
      },
    });

    revalidatePath(`/documents/${roomId}`);
    return parseStringify(updatedRoom);
  } catch (error) {
    console.log(`Error happened while updating a room: ${error}`);
  }
};

export const getDocuments = async () => {
  try {
    const { email } = await requireUser();
    const rooms = await liveblocks.getRooms({ userId: email });

    return parseStringify(rooms);
  } catch (error) {
    console.log(`Error happed while getting rooms ${error}`);
  }
};

export const updateDocumentAccess = async ({
  roomId,
  email,
  userType,
  updatedBy,
}: ShareDocumentParams) => {
  try {
    const { metadata } = await requireRoomAccess(roomId, { write: true });

    if (metadata.email === email) {
      throw new Error("You cannot change the owner's access");
    }

    const usersAccesses: RoomAccesses = {
      [email]: getAccessType(userType) as AccessType,
    };

    const room = await liveblocks.updateRoom(roomId, { usersAccesses });

    if (room) {
      const notificationId = nanoid();

      await liveblocks.triggerInboxNotification({
        userId: email,
        kind: "$documentAccess",
        subjectId: notificationId,
        activityData: {
          userType,
          title: `You have been granted ${userType} access to the document by ${updatedBy.name}`,
          updatedBy: updatedBy.name,
          avatar: updatedBy.avatar,
          email: updatedBy.email,
        },
        roomId,
      });
    }

    revalidatePath(`/documents/${roomId}`);
    return parseStringify(room);
  } catch (error) {
    console.log(`Error happed while updating a room access: ${error}`);
  }
};

export const removeCollaborator = async ({
  roomId,
  email,
}: {
  roomId: string;
  email: string;
}) => {
  try {
    const room = await requireRoomAccess(roomId, { write: true });

    if (room.metadata.email === email) {
      throw new Error("You cannot remove yourself from this document");
    }

    const updatedRoom = await liveblocks.updateRoom(roomId, {
      usersAccesses: {
        [email]: null,
      },
    });

    revalidatePath(`/documents/${roomId}`);
    return parseStringify(updatedRoom);
  } catch (error) {
    console.log(`Error happened while removing a collaborator ${error}`);
  }
};
export const deleteDocument = async (roomId: string) => {
  try {
    await requireRoomAccess(roomId, { write: true });
    await liveblocks.deleteRoom(roomId);
  } catch (error) {
    console.log(`Error happened while deleting a room: ${error}`);
    return;
  }

  revalidatePath("/");
  // redirect() works by throwing, so it must stay outside the try block
  redirect("/");
};
