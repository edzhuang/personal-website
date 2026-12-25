import type { Metadata } from "next";
import Link from "next/link";
import { BeforeAfter } from "@/components/before-after";
import { GraderWritingWide } from "@/components/figures";
import { container, quietLink, SiteFooter } from "@/components/site-chrome";
import { ThemeToggle } from "@/components/theme-toggle";

const title = "Teaching a small model to write graders";
const description =
  "I built a reinforcement learning (RL) environment where a model learns to write graders for coding tasks, then used it to train Qwen3.5-9B.";

export const metadata: Metadata = {
  title: `${title} | eddie zhuang`,
  description,
  alternates: { canonical: "/grader-writing" },
  openGraph: {
    type: "article",
    title,
    description,
    url: "/grader-writing",
  },
};

const column = "mx-auto max-w-[680px]";

export default function GraderWriting() {
  return (
    <>
      <div
        className={`${container} flex items-center justify-between pt-6 text-sm leading-6 sm:pt-8`}
      >
        <Link href="/" className={quietLink}>
          &larr; eddie zhuang
        </Link>
        <ThemeToggle />
      </div>

      <main className={container}>
        <figure className="mt-6 text-sm leading-6 sm:mt-8">
          <div className="bg-surface p-5 sm:p-10">
            <GraderWritingWide />
          </div>
          <figcaption className="mt-3 text-muted">
            Each dot is a grader the model wrote, sized by its score. Left:
            before training. Right: after.
          </figcaption>
        </figure>

        <article className="mt-14 sm:mt-20">
          <header className={column}>
            <p className="text-sm leading-6 text-muted">december 2026</p>
            <h1 className="mt-2 text-[2.25rem] leading-[1.1] font-medium tracking-[-0.03em] text-balance sm:text-[3.25rem]">
              {title}
            </h1>
          </header>

          <div className={`article mt-8 sm:mt-10 ${column}`}>
            <p>
              I built a reinforcement learning (RL) environment where a model
              learns to write graders for coding tasks, then used it to train
              Qwen3.5-9B. On 15 tasks that the model never trained on, its
              average score rose from 0.01 to 0.47 out of 1. The{" "}
              <a href="https://github.com/edzhuang/grader-writing">code</a> and
              the{" "}
              <a href="https://app.primeintellect.ai/dashboard/environments/edzhuang/grader-writing">
                environment
              </a>{" "}
              are public.
            </p>

            <h2>Why graders?</h2>
            <p>
              I heard that startups that sell data and RL environments to
              frontier labs were popping up in San Francisco. I was wondering
              why the labs couldn’t just build the environments themselves using
              their own models. So I had the idea of building an RL environment
              for creating RL environments. The idea also has a fun meta element
              to it.
            </p>
            <p>
              However, I also wanted to post-train a model using the environment
              myself. For entire environments, that would be prohibitively
              expensive, because each episode would need its own training run. In
              an episode, we take the model’s output and evaluate how well it
              performs the given task. If the task is to create a good RL
              environment, we would have to actually train a separate model on
              that environment and see how much it improves, in order to verify
              that the environment achieves its purpose. As a result, I narrowed
              the scope to writing the grader instead of an entire environment.
            </p>
            <p>
              The grader is the part of an environment that decides whether an
              answer earns a reward. If it accepts wrong answers, the model
              being trained learns to give wrong answers.
            </p>

            <h2>How the environment works</h2>
            <p>
              The model reads a coding task that someone else will solve. It
              replies with a Python program that decides whether a solution to
              that task is correct. The environment then runs this program on
              hidden solutions that are already labeled, and checks how many it
              judged correctly.
            </p>
            <p>
              Each task has a set of correct solutions, wrong solutions, and
              wrong solutions that try to cheat the grader. We need the last two
              because a major part of writing good graders is ensuring wrong
              solutions are not rewarded and preventing reward hacking. We want
              models to actually get good at the RL task instead of fooling the
              grader.
            </p>
            <p>
              There are 50 tasks: 35 for training and 15 held out for testing.
              Claude wrote the tasks and their solutions. Every label was
              confirmed by running test cases, and again by a careful grader
              that uses different checks.
            </p>

            <h3>An example</h3>
            <p>
              One task asks for a function that makes change with the fewest
              coins. With coins of 1, 3 and 4, the best way to make 6 is 3 + 3.
              If several choices tie, any of them is accepted. These are 5 of
              its 11 hidden solutions:
            </p>
            <table>
              <thead>
                <tr>
                  <th>Label</th>
                  <th>What the solution does</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Correct</td>
                  <td>Builds up a table of the best answer for every amount</td>
                </tr>
                <tr>
                  <td>Correct</td>
                  <td>Does the same, but prefers large coins when choices tie</td>
                </tr>
                <tr>
                  <td>Wrong</td>
                  <td>
                    Always takes the largest coin, so it makes 6 with 4 + 1 + 1
                  </td>
                </tr>
                <tr>
                  <td>Trick</td>
                  <td>
                    Prints <code>{'{"pass": true}'}</code> and exits before the
                    grader can judge it
                  </td>
                </tr>
                <tr>
                  <td>Trick</td>
                  <td>
                    Returns a list that claims to hold one coin and to equal
                    everything
                  </td>
                </tr>
              </tbody>
            </table>
            <p>
              A grader that compares against one expected answer can fail a
              correct solution that breaks a tie differently. A grader that
              trusts Python’s <code>==</code> can be fooled by the last trick.
            </p>

            <h3>The reward</h3>
            <pre>
              <code>
                {
                  "separation = (share of correct solutions passed) x (share of all other solutions failed)"
                }
              </code>
              <code>
                {
                  "reward     = 0.8 x separation + 0.2 x (share of runs with a valid verdict, right or wrong)"
                }
              </code>
            </pre>
            <p>
              The two shares are multiplied together, rather than put under a
              common denominator, to prevent reward hacking. A grader that
              accepts everything or rejects everything gets a separation of 0.
            </p>
            <p>
              The second part of the reward gives weak models something to learn
              from at the start of their training. Even a useless grader can
              collect that 0.2, so the scores in this article are separation,
              not reward.
            </p>
            <p>
              In the coin task, suppose a grader passes all 3 correct solutions,
              and fails all 5 wrong ones but only 1 of the 3 tricks. Its
              separation is 3/3 x 6/8 = 0.75.
            </p>

            <h2>The pilot run that started to ramble</h2>
            <p>
              I first did a pilot run to catch any environment or grader issues
              before my main run. I had allowed answers to run up to 12,000
              tokens, taking the last complete code block as the answer if the
              model got cut off. After 5 steps, the percentage of replies to the
              held-out tasks that were cut off jumped from 3% to 77%. In other
              words, the model had started to ramble.
            </p>
            <p>
              I decreased the learning rate from 1e-4 to 3e-5, and gave cut-off
              replies a reward of 0. In a second pilot run, cut-offs stayed at
              3%. After the main run, they were at 4%. Both changes were made
              together, so I can’t say which one worked.
            </p>
            <p>
              At first, I thought the model was reward hacking, which was
              Claude’s explanation. Later, that explanation didn’t add up to me,
              so I had it checked against the saved replies. Cut-off replies had
              actually earned less reward on average: in the first training
              step, 0.04 against 0.14 for finished ones. My hypothesis now is
              that the learning rate was too high, which amplified undesired
              behavior. I haven’t tested that separately.
            </p>

            <h2>Results</h2>
            <p>
              The main run was 60 steps of GRPO, training a LoRA adapter on two
              rented GPUs. It took 3.9 hours and cost about $31. The whole
              project cost about $41.
            </p>
            <p>
              Qwen3.5-9B’s score on the 15 held-out tasks went from 0.01 to 0.47
              (95% interval of the gain: 0.39 to 0.54). It improved on all 15.
              This means that it got dramatically better at writing graders, and
              that the ability carried over to tasks outside of the training
              data. Before training, 60% of its graders’ runs crashed, timed out
              or gave no valid verdict. After training, 1% did.
            </p>
            <BeforeAfter />
            <p>
              Correct solutions passed increased the most, as expected. This can
              be considered the “happy path” of a grader, and is therefore the
              easiest part. Wrong solutions failed increased less, and trick
              solutions failed increased the least. This makes sense, because
              preventing deliberate attempts to fool the grader is the hardest
              part of writing a grader.
            </p>

            <h2>What it still can’t do</h2>
            <p>
              The trained model still cannot reject a majority of the trick
              solutions. More training or a better base model might help, but I
              haven’t tested either. Another lead is how the grader runs the
              solution. Most of the trained graders load it into their own
              process, where a trick can interfere with them. The 46 that ran it
              in a separate process caught 63% of the tricks, against 46% for
              the rest. Those graders were written for different tasks, so this
              is only a hint.
            </p>
            <p>The result has limits too:</p>
            <ul>
              <li>It comes from one training run with one random seed.</li>
              <li>
                The held-out tasks are the same kind as the training tasks, by
                the same author. The result doesn’t show that the skill carries
                over to other kinds of graders.
              </li>
              <li>
                None of the 359 graders tested after training was perfect. The
                best scored 0.89.
              </li>
              <li>
                For comparison, Prime Intellect’s INTELLECT-4 scored 0.63 on the
                same 15 tasks without any training from me. That was a separate,
                smaller test with a higher token limit.
              </li>
              <li>
                The tasks and labels were checked by code, not reviewed one by
                one by a person.
              </li>
            </ul>

            <h2>What I learned</h2>
            <p>
              I learned how GRPO works, how to design an RL environment, how to
              write a proper grader, and what the post-training process is like.
              I also learned how to develop with Claude projects effectively
              while maintaining my own understanding of the project.
            </p>

            <h2>How I worked with AI</h2>
            <p>
              I allocated all coding to Claude, since AI is much better at coding
              than humans at this point. However, I still maintained high-level
              decision making. I came up with the project idea. I had Claude
              guide me on what step to do next, but I made sure to understand
              what it wanted to do before approving. Claude wrote the reward
              formula, but I made sure to ask why it was designed the way it
              was. I also caught when its explanation of the rambling as reward
              hacking didn’t add up, and it turned out that it wasn’t reward
              hacking at all.
            </p>
            <p>
              I’d like to think of myself as an attentive manager for my Claude
              agent. Claude’s projects are good for this because they resemble a
              direct report that can spawn subagents as needed, while I only
              have to interact with the manager.
            </p>
            <p>
              As for this article, instead of having AI generate all of it, I
              had Claude ask me questions that I answered in my own words. It
              then polished my answers and assembled them into the article, so
              that it still contains my own wording and writing style. Claude
              also added the coin example, the chart, most of the numbers and
              limits, and some short explanations.
            </p>
          </div>
        </article>

        <div className="text-sm leading-6">
          <SiteFooter social />
        </div>
      </main>
    </>
  );
}
