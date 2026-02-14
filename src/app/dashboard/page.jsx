import { getAuthsession } from "@/lib/auth";

export default async function Dashboard() {
    const session = await getAuthsession();
    console.log(session);

    return (
        <div className="w-full h-screen flex justify-center items-center">
            {
                session ? (
                    <h1 className="text-2xl font-bold">
                        Welcome to Dashboard
                    </h1>
                ) : (
                    <h1 className="text-2xl font-bold">
                        You need to sign in to access the dashboard
                    </h1>
                )
            }
        </div>
    );
}
