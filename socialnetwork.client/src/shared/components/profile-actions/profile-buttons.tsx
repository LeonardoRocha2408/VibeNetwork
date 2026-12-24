interface FollowProps {
    isFollowing: boolean | undefined
    follow: () => void
}

export default function Follow({isFollowing, follow}: FollowProps) {
    const width = window.innerWidth;
    return (
        <div className={`flex items-center ml-4 mt-2 rounded-2xl px-5
            ${isFollowing ? "bg-[var(--bottom-bar)]" : "bg-[var(--main-text-color)]"}`}
            onClick={() => follow()}>
            <p className={`${isFollowing ? "text-[var(--main-text-color)]!" : "text-[var(--background-color)]!"}`}>
                <b>
                    {isFollowing ? "Following" : "Follow"}
                </b>
            </p>
        </div>
    )
}
