export class HomeController {
  home() {
    return {
      name: "BlogSphere",
      description: "A place where ideas come alive, stories find their voice, and perspectives connect. Explore, read, and share something meaningful.",
      author: "Ifunanya",
      time: new Date(),
    };
  }

  health() {
    return {
      status: "ok",
    };
  }
}
