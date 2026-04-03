"use client";

import { motion, Variants } from "framer-motion";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, ExternalLink, Code2, Mail } from "lucide-react";

// Custom SVG components for missing Lucide icons in this version
const GithubIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.28 1.15-.28 2.35 0 3.5-.73 1.02-1.08 2.25-1 3.5 0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

import { ThemeToggle } from "@/components/ThemeToggle";
import { LivePresence } from "@/components/LivePresence";
import Analytics from "@/components/Analytics";
import ContactForm from "@/components/ContactForm";

type ProfileSettings = {
  full_name?: string;
  job_title?: string;
  bio?: string;
  github_url?: string;
  linkedin_url?: string;
  email_address?: string;
  custom_fields?: any;
};

type Project = {
  id: string;
  title: string;
  description: string;
  github_url: string;
  live_url: string;
  image_url: string;
  technologies: string | string[];
};

type PortfolioHomeProps = {
  profile: ProfileSettings | null;
  avatarUrl: string | null;
  resumeUrl: string | null;
  projects: Project[];
};

export default function PortfolioHome({ profile, avatarUrl, resumeUrl, projects }: PortfolioHomeProps) {
  // Define animation variants for sequenced staggered children
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 60 } }
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 relative isolate">
      {/* BACKGROUND GLOWS */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-purple-500/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[10%] right-[-10%] w-[60%] h-[60%] bg-blue-500/10 blur-[120px] rounded-full" />
      </div>
      
      {/* Navigation Layer */}
      <nav className="fixed top-0 w-full z-50 backdrop-blur-md bg-background/70 border-b">
         <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
            <span className="font-bold text-lg tracking-tight">
               {profile?.full_name ? profile.full_name.split(' ')[0] : ''}
               <span className="text-primary">.</span>
            </span>
            <div className="flex items-center gap-3">
               <LivePresence />
               <ThemeToggle />
            </div>
         </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 pt-32 pb-24 space-y-32">
        
        {/* HERO SECTION */}
        <motion.section 
          className="flex flex-col-reverse md:flex-row items-center justify-between gap-12"
          initial="hidden"
          animate="show"
          variants={containerVariants}
        >
          <div className="flex-1 space-y-6 text-center md:text-left">
            <motion.div variants={itemVariants} className="space-y-2">
              <h2 className="text-primary font-medium tracking-wider uppercase text-sm">
                Get to know me
              </h2>
              <h1 className="text-5xl md:text-7xl font-bold tracking-tighter">
                Hi, I'm {profile?.full_name}
              </h1>
              
              {/* Conditional Title Rendering */}
              {profile?.job_title && (
                <p className="text-xl md:text-3xl font-medium text-muted-foreground pt-6 md:pt-4">
                  {profile.job_title}
                </p>
              )}
            </motion.div>
            
            <motion.div variants={itemVariants} className="pt-8 md:pt-8">
              <p className="text-muted-foreground leading-relaxed max-w-xl mx-auto md:mx-0 text-lg">
                {profile?.bio}
              </p>
            </motion.div>

            {/* SOCIAL ICONS ROW */}
            <motion.div variants={itemVariants} className="pt-6 flex items-center justify-center md:justify-start gap-4">
              {[
                { icon: GithubIcon, href: profile?.github_url, label: "GitHub" },
                { icon: LinkedinIcon, href: profile?.linkedin_url, label: "LinkedIn" },
                { icon: Mail, href: profile?.email_address ? `mailto:${profile.email_address}` : "", label: "Email" },
              ].filter(social => social.href).map((social, i) => (
                <motion.a
                  key={i}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-primary/10 hover:border-primary/40 hover:text-primary transition-all duration-300 backdrop-blur-md shadow-lg"
                  whileHover={{ y: -5, scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  title={social.label}
                >
                  <social.icon className="w-5 h-5" />
                </motion.a>
              ))}
            </motion.div>

            {profile?.custom_fields && Array.isArray(profile.custom_fields) && profile.custom_fields.length > 0 && (
              <motion.div variants={itemVariants} className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-x-6 gap-y-2">
                {profile.custom_fields.map((info: { label: string; value: string }, index: number) => (
                  <div key={index} className="flex items-center gap-1.5 text-sm bg-muted/40 border px-3 py-1.5 rounded-lg shadow-sm">
                     <span className="font-semibold text-foreground/80">{info.label}:</span>
                     <span className="text-muted-foreground">{info.value}</span>
                  </div>
                ))}
              </motion.div>
            )}

            <motion.div variants={itemVariants} className="pt-4 flex flex-wrap items-center justify-center md:justify-start gap-4">
              {resumeUrl ? (
                <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className={buttonVariants({ size: "lg", className: "gap-2 rounded-full px-8 h-12 shadow-md hover:scale-105 transition-transform duration-300" })}>
                  <Download className="w-4 h-4" /> Download CV
                </a>
              ) : (
                <Button size="lg" disabled className="gap-2 rounded-full px-8 h-12">
                  <Download className="w-4 h-4" /> CV Unavailable
                </Button>
              )}
            </motion.div>
          </div>

          <motion.div 
            variants={itemVariants} 
            className="w-48 h-48 md:w-80 md:h-80 shrink-0 relative"
          >
            {avatarUrl ? (
              <div className="absolute inset-0 rounded-full overflow-hidden border-4 border-background shadow-2xl z-10 bg-muted">
                <img src={avatarUrl} alt="Portrait" className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="absolute inset-0 rounded-full bg-muted border-4 border-dashed animate-pulse flex items-center justify-center shadow-xl z-10">
                 <span className="text-muted-foreground text-sm">No Photo</span>
              </div>
            )}
            <div className="absolute inset-[-10%] bg-primary/20 blur-3xl rounded-full z-0 mix-blend-multiply dark:mix-blend-screen opacity-50" />
          </motion.div>
        </motion.section>

        {/* PROJECTS SECTION */}
        <motion.section 
          className="space-y-12"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          variants={containerVariants}
        >
          <motion.div variants={itemVariants} className="space-y-2 text-center md:text-left">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Featured Projects</h2>
            <p className="text-muted-foreground">Some of the things I've built recently.</p>
          </motion.div>

          {projects.length === 0 ? (
            <motion.div variants={itemVariants} className="py-24 text-center border border-dashed rounded-3xl bg-muted/10">
              <p className="text-muted-foreground">No projects are currently visible.</p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {projects.map((project) => {
                const techArray = typeof project.technologies === 'string' 
                   ? project.technologies.split(',').map(t => t.trim()).filter(Boolean)
                   : (Array.isArray(project.technologies) ? project.technologies : []);

                return (
                  <motion.div key={project.id} variants={itemVariants} className="group relative">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-indigo-500 rounded-3xl opacity-0 group-hover:opacity-30 blur transition duration-500" />
                    
                    <div className="relative h-full flex flex-col bg-white/5 dark:bg-black/20 backdrop-blur-md rounded-3xl border border-white/10 shadow-xl overflow-hidden z-10 transition-transform duration-300 hover:-translate-y-1">
                      <div className="aspect-[4/3] bg-muted relative overflow-hidden flex items-center justify-center">
                        {project.image_url ? (
                          <img 
                            src={project.image_url} 
                            alt={project.title} 
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center bg-muted/40">
                             <Code2 className="w-12 h-12 text-muted-foreground/30" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                      </div>

                      <div className="p-6 md:p-8 flex-1 flex flex-col justify-between space-y-6">
                        <div className="space-y-3">
                          <h3 className="font-bold text-xl leading-tight">{project.title}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                            {project.description}
                          </p>
                        </div>

                        <div className="space-y-6 mt-auto">
                          <div className="flex flex-wrap gap-2">
                            {techArray.slice(0, 4).map((tech: string, i: number) => (
                              <Badge key={i} variant="secondary" className="font-mono text-[10px] tracking-wide bg-primary/10 text-primary hover:bg-primary/20 transition-colors border-none">
                                {tech}
                              </Badge>
                            ))}
                            {techArray.length > 4 && (
                               <Badge variant="outline" className="font-mono text-[10px] text-muted-foreground/50 border-dashed">
                                 +{techArray.length - 4}
                               </Badge>
                            )}
                          </div>

                          <div className="flex items-center gap-3 pt-4 border-t border-border/50">
                            {project.github_url && (
                                <a href={project.github_url} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline", size: "sm", className: "rounded-full shadow-xs gap-2" })}>
                                  <Code2 className="w-3.5 h-3.5" /> Source
                                </a>
                            )}
                            {project.live_url && (
                                <a href={project.live_url} target="_blank" rel="noreferrer" className={buttonVariants({ size: "sm", className: "rounded-full shadow-xs gap-2" })}>
                                  <ExternalLink className="w-3.5 h-3.5" /> Live Demo
                                </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.section>

        {/* CONTACT SECTION */}
        <ContactForm />
      </main>

      {/* TRACKING COMPONENT */}
      <Analytics />

      <footer className="border-t py-12 text-center text-muted-foreground">
        <p className="text-sm">
          © {new Date().getFullYear()} {profile?.full_name}. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
