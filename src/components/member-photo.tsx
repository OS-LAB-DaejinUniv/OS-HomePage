import Image from "next/image";
import leaderPhoto from "@/assets/people/yeonjin-kim.jpg";
import { Avatar } from "./avatar";

type Props = { member: { role: string; github: string }; name: string };

/** 구성원 사진. 랩장은 직접 받은 사진을, 나머지는 GitHub 프로필 사진을 씁니다. */
export function MemberPhoto({ member, name }: Props) {
  if (member.role !== "leader") return <Avatar github={member.github} name={name} />;
  return (
    <Image
      src={leaderPhoto}
      alt=""
      sizes="240px"
      className="size-full scale-[2.1] object-cover object-[70%_72%]"
    />
  );
}
