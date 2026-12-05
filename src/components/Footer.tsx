import { Mail } from 'lucide-react';
import { GithubIcon as Github, LinkedinIcon as Linkedin } from './SocialIcons';

export default function Footer() {
  return (
    <footer className="border-t border-[#292029]/80 bg-[#080808] py-10">
      <div className="max-w-7xl mx-auto px-6 md:px-10 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="text-center sm:text-left">
          <p className="text-base font-bold text-[#F5F5F5]">
            Shagun <span className="text-[#FF168F]">Raj</span>
          </p>
          <p className="text-xs font-mono text-[#858085] mt-1">
            B.Tech CSE | Data Science Student
          </p>
        </div>

        <div className="flex items-center gap-4">
          <a
            href="https://github.com/Shagun1177"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="text-[#858085] hover:text-[#FF168F] transition-colors"
          >
            <Github className="w-4 h-4" />
          </a>
          <a
            href="https://www.linkedin.com/in/shagun-raj-774329410/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="text-[#858085] hover:text-[#FF168F] transition-colors"
          >
            <Linkedin className="w-4 h-4" />
          </a>
          <a
            href="mailto:shagunrajsrivastava1208@gmail.com"
            aria-label="Email"
            className="text-[#858085] hover:text-[#FF168F] transition-colors"
          >
            <Mail className="w-4 h-4" />
          </a>
        </div>

        <p className="text-xs text-[#858085]">
          © {new Date().getFullYear()} Shagun Raj. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
