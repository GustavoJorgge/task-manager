import { Outlet } from "@tanstack/react-router";
import Header from "../components/header";

export default function RootLayout() {
  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
    </>
  );
}