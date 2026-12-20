import Toaster from "@/components/ui/Toaster";
import AppRouter from "./routes/AppRouter";

export default function App() {
  return (
    <>
      <Toaster />

      <p>Navbar</p>

      <main>
        <AppRouter />
      </main>

      <p>Footer</p>
    </>
  );
}
