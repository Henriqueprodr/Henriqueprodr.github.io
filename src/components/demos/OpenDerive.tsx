"use client";

import { C, Frame, Label, Panel } from "../schematics/primitives";
import { Cursor, DemoStage, lerp, seg } from "./DemoStage";

// OpenDerive: a handwritten step is checked against the line before it, flagged with a
// hint card, then rewritten and ticked. The ink is the app's own demo pen strokes.

const LINE1 = [
  "M499 556 L501 555 L502 551 L504 548 L506 546 L509 545 L511 544 L513 546 L516 549 L519 552 L519 556 L519 560 L518 564 L515 570 L509 579 L503 589 L503 593 L510 593 L517 593 L521 593",
  "M545 543 L543 546 L541 551 L538 556 L537 561 L536 568 L536 575 L537 580 L540 585 L544 590 L545 592",
  "M560 562 L563 566 L570 575 L578 585 L581 589",
  "M581 563 L578 567 L570 576 L564 586 L560 590",
  "M606 558 L606 564 L606 576 L606 587 L606 593",
  "M593 577 L598 577 L607 576 L616 576 L620 576",
  "M633 548 L635 548 L638 546 L641 545 L644 545 L646 547 L649 550 L651 553 L650 558 L649 562 L648 564 L646 566 L642 567 L643 569 L646 571 L649 572 L651 575 L652 579 L652 583 L650 586 L648 589 L645 592 L641 592 L638 590 L635 589 L633 588",
  "M665 543 L666 546 L669 551 L671 555 L673 562 L674 568 L674 574 L673 580 L669 585 L666 590 L665 592",
  "M701 559 L702 565 L702 577 L702 588 L702 594",
  "M687 576 L692 576 L700 576 L710 576 L714 576",
  "M728 556 L729 554 L730 551 L732 547 L734 545 L736 545 L739 544 L742 545 L744 549 L746 552 L748 555 L747 559 L746 564 L743 570 L737 579 L731 588 L731 593 L738 592 L745 593 L749 593",
  "M762 562 L766 567 L773 575 L780 585 L784 589",
  "M784 562 L781 566 L773 576 L766 584 L762 589",
  "M796 561 L801 561 L812 561 L821 561 L826 561",
  "M796 576 L801 576 L811 576 L821 576 L826 576",
  "M835 556 L835 555 L838 551 L839 548 L841 546 L844 545 L847 544 L849 545 L852 549 L854 552 L854 556 L854 560 L854 564 L850 570 L844 579 L838 588 L839 593 L846 593 L853 593 L856 593",
  "M887 545 L886 545 L884 547 L881 548 L879 551 L877 556 L875 560 L874 566 L874 571 L874 577 L874 579 L874 578 L874 576 L874 575 L875 573 L876 572 L877 570 L878 570 L878 569 L879 568 L880 567 L881 568 L882 567 L883 567 L884 568 L885 569 L885 570 L887 570 L887 572 L887 573 L888 574 L889 576 L889 578 L889 579 L889 581 L889 582 L889 584 L888 586 L888 586 L887 588 L886 589 L885 590 L885 591 L884 592 L883 592 L882 592 L881 593 L880 592 L879 592 L878 591 L877 590 L876 589 L876 588 L875 587 L874 585 L874 584 L874 583 L874 581 L874 580",
];
const LINE2 = [
  "M515 673 L515 665 L515 649 L515 632 L513 630 L507 641 L502 652 L503 658 L511 657 L519 657 L522 657",
  "M536 641 L540 646 L547 655 L555 665 L558 669",
  "M558 642 L554 647 L547 656 L539 665 L535 669",
  "M582 639 L582 644 L583 655 L583 667 L582 673",
  "M569 655 L574 655 L583 655 L592 655 L597 655",
  "M626 625 L624 626 L622 627 L620 629 L618 632 L616 637 L614 642 L613 647 L613 653 L612 658 L612 660 L613 658 L612 657 L613 655 L614 654 L614 653 L615 651 L616 650 L616 649 L617 649 L618 649 L619 648 L620 648 L621 649 L622 649 L623 650 L624 650 L625 651 L626 653 L626 654 L627 655 L627 657 L627 659 L627 660 L628 662 L627 663 L627 665 L627 667 L626 668 L625 669 L625 670 L624 671 L623 672 L622 673 L621 673 L620 674 L619 673 L619 673 L618 673 L616 672 L615 671 L615 670 L614 669 L613 668 L613 667 L613 665 L612 663 L613 662 L612 661",
  "M641 641 L647 641 L657 641 L667 641 L672 641",
  "M642 656 L646 656 L657 656 L667 656 L672 656",
  "M681 636 L682 635 L684 631 L685 628 L688 625 L690 625 L693 624 L695 625 L697 629 L700 632 L701 635 L700 640 L700 644 L697 650 L690 659 L684 668 L685 673 L692 673 L699 672 L702 673",
  "M734 625 L733 627 L730 627 L728 629 L726 632 L724 637 L722 642 L721 647 L721 652 L721 658 L721 660 L721 658 L721 657 L721 655 L722 654 L723 653 L723 651 L724 651 L725 649 L725 649 L727 649 L727 648 L728 648 L729 649 L730 649 L731 650 L732 650 L733 651 L734 652 L734 654 L735 655 L735 657 L736 658 L736 660 L736 661 L735 663 L735 665 L735 667 L734 668 L734 669 L733 670 L732 671 L731 672 L730 673 L730 673 L728 674 L728 673 L726 673 L726 673 L725 672 L724 671 L723 670 L723 669 L722 668 L721 667 L721 665 L721 663 L721 662 L720 661",
];
const WRONG = [
  "M515 754 L515 753 L515 750 L515 747 L515 744 L515 741 L515 738 L515 735 L515 732 L515 729 L515 726 L515 723 L515 720 L515 718 L515 715 L515 712 L515 708 L515 705 L514 708 L513 711 L511 714 L510 717 L508 719 L507 722 L506 725 L505 727 L503 730 L502 733 L500 736 L499 739 L502 738 L505 738 L507 739 L509 739 L512 739 L515 738 L517 738 L520 738 L522 738",
  "M536 722 L537 723 L539 725 L541 728 L543 730 L544 732 L546 734 L548 736 L550 739 L552 741 L554 743 L555 746 L557 748 L558 749",
  "M559 722 L558 723 L556 726 L554 728 L552 730 L551 733 L549 735 L547 737 L545 739 L543 742 L542 744 L540 746 L538 748 L537 749",
  "M570 722 L571 722 L574 721 L577 721 L579 721 L582 721 L585 722 L589 722 L592 722 L595 721 L598 721 L600 722",
  "M570 736 L572 736 L575 736 L578 736 L581 736 L584 736 L586 736 L589 736 L592 736 L594 736 L597 736 L600 736",
  "M609 717 L610 715 L611 713 L612 711 L614 708 L615 707 L617 706 L619 706 L621 705 L623 705 L625 708 L626 710 L628 712 L629 714 L629 716 L629 719 L629 721 L628 724 L628 726 L627 728 L626 730 L624 733 L623 735 L621 737 L620 739 L618 741 L616 743 L615 746 L614 748 L612 750 L610 752 L611 754 L613 754 L616 753 L618 753 L620 754 L623 754 L625 754 L628 754 L631 754",
  "M662 706 L660 706 L658 708 L655 709 L654 710 L653 712 L652 714 L651 717 L650 720 L649 722 L649 725 L649 727 L648 730 L648 733 L648 736 L648 738 L648 741 L648 740 L648 738 L648 737 L649 735 L650 734 L650 732 L651 731 L651 730 L653 729 L654 729 L654 729 L655 728 L657 729 L657 729 L658 729 L659 730 L660 731 L661 732 L661 733 L662 735 L662 736 L663 738 L663 740 L663 741 L663 742 L663 745 L662 746 L662 747 L661 749 L661 750 L660 751 L659 752 L658 753 L657 753 L656 753 L655 754 L655 754 L654 753 L653 753 L651 752 L651 751 L650 750 L649 749 L649 747 L648 746 L648 744 L648 743 L648 741",
  "M693 719 L693 720 L692 723 L692 726 L693 729 L693 732 L693 735 L693 737 L693 740 L693 743 L692 746 L692 749 L693 752 L693 753",
  "M679 736 L681 736 L684 736 L687 736 L690 736 L693 736 L696 736 L699 736 L702 736 L705 736 L707 736",
  "M734 705 L733 706 L731 708 L728 709 L726 710 L725 713 L725 715 L724 718 L723 720 L722 723 L722 725 L721 728 L721 731 L721 734 L721 736 L720 739 L721 740 L721 738 L721 736 L722 735 L722 733 L722 732 L723 731 L724 730 L725 729 L726 729 L727 728 L728 728 L729 728 L730 728 L730 728 L731 730 L732 730 L733 731 L734 732 L735 734 L735 735 L735 737 L736 738 L736 740 L736 741 L735 743 L736 745 L735 746 L735 747 L734 749 L733 750 L733 751 L732 752 L731 752 L730 753 L729 753 L728 753 L727 753 L726 752 L725 752 L724 751 L723 750 L723 749 L722 748 L721 746 L721 744 L721 743 L721 742 L721 741",
];
const FIX = [
  "M516 753 L516 751 L516 748 L516 745 L516 742 L516 739 L516 735 L516 732 L516 729 L516 726 L516 722 L516 719 L516 716 L516 714 L516 711 L516 707 L516 704 L515 707 L514 710 L512 713 L511 715 L509 718 L508 721 L507 724 L506 726 L504 729 L503 732 L502 735 L501 737 L503 737 L506 738 L509 738 L511 738 L513 738 L516 738 L518 738 L521 738 L524 737",
  "M537 723 L538 724 L539 727 L541 729 L543 732 L545 734 L547 736 L548 738 L550 740 L552 742 L554 745 L556 747 L558 750 L559 751",
  "M559 722 L558 723 L556 726 L555 728 L553 730 L551 732 L549 735 L547 737 L545 739 L543 742 L541 744 L540 746 L538 749 L537 750",
  "M570 722 L572 722 L575 722 L578 722 L580 722 L584 722 L586 722 L589 722 L592 722 L595 722 L598 722 L600 722",
  "M570 736 L572 736 L575 736 L578 736 L580 736 L584 737 L587 737 L590 736 L593 736 L595 736 L598 736 L600 737",
  "M611 716 L611 715 L612 714 L613 711 L614 709 L615 707 L616 706 L618 706 L619 705 L621 704 L623 704 L625 706 L626 707 L627 709 L628 711 L629 712 L630 714 L630 716 L630 718 L630 720 L629 722 L629 725 L628 727 L626 729 L625 732 L624 734 L622 736 L621 738 L619 740 L617 743 L616 745 L614 748 L613 750 L611 752 L611 753 L614 753 L616 753 L619 753 L621 753 L624 753 L626 753 L628 753 L630 753 L632 753",
  "M656 705 L657 706 L657 706 L658 706 L659 707 L659 707 L660 709 L661 709 L662 711 L662 712 L663 714 L663 715 L664 717 L664 719 L664 721 L664 723 L665 725 L665 726 L665 729 L665 731 L665 733 L665 735 L665 737 L664 739 L664 741 L664 743 L663 745 L663 746 L662 748 L662 749 L661 751 L660 751 L660 752 L659 753 L658 753 L657 754 L657 754 L656 754 L655 754 L654 753 L654 753 L653 752 L653 752 L652 750 L651 749 L650 748 L650 746 L650 744 L649 743 L648 741 L649 739 L648 737 L648 735 L648 733 L648 731 L647 729 L648 727 L648 725 L648 723 L648 720 L649 718 L649 717 L649 715 L650 713 L650 712 L651 711 L651 709 L652 708 L653 708 L654 706 L655 706 L655 706 L656 706 L656 705",
];

type Pt = [number, number];
type Stroke = { d: string; pts: Pt[]; cum: number[] };

function stroke(d: string): Stroke {
  const pts = d
    .slice(1)
    .split(" L")
    .map((p) => p.split(" ").map(Number) as Pt);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  return { d, pts, cum };
}

const L1 = LINE1.map(stroke);
const L2 = LINE2.map(stroke);
const W = WRONG.map(stroke);
const F = FIX.map(stroke);

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

/** Point at fraction p (by length) along a stroke. */
function at(s: Stroke, p: number): Pt {
  const total = s.cum[s.cum.length - 1];
  const target = p * total;
  let i = 1;
  while (i < s.cum.length - 1 && s.cum[i] < target) i++;
  const span = s.cum[i] - s.cum[i - 1] || 1;
  const k = clamp((target - s.cum[i - 1]) / span);
  return [lerp(s.pts[i - 1][0], s.pts[i][0], k), lerp(s.pts[i - 1][1], s.pts[i][1], k)];
}

/** Spread strokes over [a, b] in proportion to their length, with a short pen lift between them. */
function schedule(strokes: Stroke[], a: number, b: number) {
  const lift = 40;
  const lens = strokes.map((s) => s.cum[s.cum.length - 1]);
  const total = lens.reduce((x, y) => x + y, 0) + lift * (strokes.length - 1);
  let pos = 0;
  return strokes.map((s, i) => {
    const start = a + ((b - a) * pos) / total;
    pos += lens[i];
    const end = a + ((b - a) * pos) / total;
    pos += lift;
    return { s, start, end };
  });
}

const WRITE_W = schedule(W, 1.6, 4.0);
const WRITE_F = schedule(F, 12.9, 14.3);

/** Where the pen tip is while a scheduled line is being written (between strokes it glides). */
function pen(plan: ReturnType<typeof schedule>, t: number): Pt {
  for (let i = 0; i < plan.length; i++) {
    const { s, start, end } = plan[i];
    if (t <= start) {
      if (i === 0) return s.pts[0];
      const prev = plan[i - 1];
      const k = seg(t, prev.end, start);
      const p0 = prev.s.pts[prev.s.pts.length - 1];
      return [lerp(p0[0], s.pts[0][0], k), lerp(p0[1], s.pts[0][1], k)];
    }
    if (t <= end) return at(s, lin(t, start, end));
  }
  const last = plan[plan.length - 1].s;
  return last.pts[last.pts.length - 1];
}

function Ink({ strokes, o = 1 }: { strokes: { s: Stroke; p: number }[]; o?: number }) {
  return (
    <g fill="none" stroke={C.text} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" opacity={o}>
      {strokes.map(({ s, p }, i) =>
        p <= 0 ? null : <path key={i} d={s.d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />,
      )}
    </g>
  );
}

function Tick({ x, y, p }: { x: number; y: number; p: number }) {
  return (
    <path
      d={`M${x} ${y + 6} L${x + 6} ${y + 12} L${x + 18} ${y - 2}`}
      fill="none"
      stroke={C.bio}
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray="1 1"
      strokeDashoffset={1 - p}
    />
  );
}

function Caption({ text, o }: { text: string; o: number }) {
  if (o <= 0) return null;
  const w = text.length * 12.6 + 48;
  return (
    <g opacity={o}>
      <rect x={1520 - w} y={182} width={w} height={52} rx={12} fill={C.surface} stroke={C.lineStrong} strokeWidth={2} />
      <Label x={1520 - w / 2} y={216} size={24} anchor="middle">
        {text}
      </Label>
    </g>
  );
}

const icon = { fill: "none", stroke: C.text2, strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Pencil({ x, y, dot }: { x: number; y: number; dot?: string }) {
  return (
    <g>
      <path d={`M${x - 9} ${y + 10} L${x - 7} ${y + 3} L${x + 5} ${y - 9} L${x + 10} ${y - 4} L${x - 2} ${y + 8} Z`} {...icon} />
      {dot && <circle cx={x + 10} cy={y + 12} r={4} fill={dot} />}
    </g>
  );
}

function TopBar() {
  return (
    <g>
      <rect x={0} y={0} width={1600} height={66} fill={C.void} />
      <line x1={0} y1={66} x2={1600} y2={66} stroke={C.line} strokeWidth={2} />
      <path d="M112 34 L122 25 L132 34 M115 32 V42 H129 V32" {...icon} />
      <path d="M168 30 A9 9 0 1 1 168 38 M168 24 V31 H175" {...icon} />
      <path d="M236 30 A9 9 0 1 0 236 38 M236 24 V31 H229" {...icon} />
      <path d="M274 27 H290 V41 H274 Z M278 23 H294 V37" {...icon} />
      <path d="M711 24 H729 M720 24 V42" {...icon} />
      <Pencil x={799} y={33} />
      <line x1={789} y1={53} x2={810} y2={53} stroke={C.bio} strokeWidth={2.4} />
      <path d="M880 24 V42 M871 33 H889" {...icon} />
      <rect x={1358} y={11} width={44} height={44} rx={8} fill={C.elevated} />
      <path d="M1368 31 L1380 25 L1392 31 L1380 37 Z M1372 33 V39 Q1380 43 1388 39 V33" {...icon} stroke={C.text} />
      <line x1={1370} y1={52} x2={1390} y2={52} stroke={C.bio} strokeWidth={2.4} />
      <circle cx={1438} cy={31} r={7} {...icon} />
      <path d="M1443 36 L1449 42" {...icon} />
      <path d="M1490 28 H1510 M1490 38 H1510" {...icon} />
      <circle cx={1503} cy={28} r={3} fill={C.void} {...{ stroke: C.text2, strokeWidth: 2.4 }} />
      <circle cx={1496} cy={38} r={3} fill={C.void} {...{ stroke: C.text2, strokeWidth: 2.4 }} />
      {[1552, 1560, 1568].map((cx) => (
        <circle key={cx} cx={cx} cy={33} r={2.2} fill={C.text2} />
      ))}
    </g>
  );
}

function Kebab({ x, y }: { x: number; y: number }) {
  return (
    <g fill={C.muted}>
      {[-6, 0, 6].map((d) => (
        <circle key={d} cx={x} cy={y + d} r={1.8} />
      ))}
    </g>
  );
}

function PageIcon({ x, y }: { x: number; y: number }) {
  return <path d={`M${x} ${y - 9} H${x + 8} L${x + 12} ${y - 5} V${y + 9} H${x} Z M${x + 3} ${y} H${x + 9} M${x + 3} ${y + 4} H${x + 9}`} {...icon} strokeWidth={1.8} stroke={C.muted} />;
}

function Sidebar() {
  return (
    <g>
      <rect x={0} y={66} width={332} height={934} fill={C.surface} />
      <line x1={332} y1={66} x2={332} y2={1000} stroke={C.line} strokeWidth={2} />
      <line x1={0} y1={150} x2={332} y2={150} stroke={C.line} strokeWidth={2} />
      <line x1={140} y1={150} x2={140} y2={1000} stroke={C.line} strokeWidth={2} />
      <Label x={27} y={118} size={22} weight={600}>
        Getting Started
      </Label>
      <path d="M248 106 L253 111 L258 106" {...icon} strokeWidth={2} />
      <path d="M302 103 L296 109 L302 115 M309 103 L303 109 L309 115" {...icon} strokeWidth={2} />

      <rect x={5} y={164} width={130} height={42} rx={8} fill={C.elevated} />
      <rect x={9} y={172} width={3} height={26} rx={1.5} fill={C.bio} />
      <Label x={25} y={192} size={18} weight={600}>
        Calculus
      </Label>
      <Kebab x={117} y={185} />
      <Label x={25} y={239} size={18} fill={C.text2}>
        Algebra
      </Label>
      <Kebab x={117} y={232} />
      <path d="M21 281 H33 M27 275 V287" {...icon} stroke={C.muted} strokeWidth={2} />
      <Label x={45} y={287} size={17} fill={C.muted}>
        Add section
      </Label>

      <PageIcon x={164} y={185} />
      <Label x={186} y={192} size={18} fill={C.text2}>
        Derivatives
      </Label>
      <Kebab x={320} y={185} />
      <rect x={144} y={211} width={184} height={42} rx={8} fill={C.elevated} />
      <rect x={148} y={219} width={3} height={26} rx={1.5} fill={C.bio} />
      <PageIcon x={164} y={232} />
      <Label x={186} y={239} size={18} weight={600}>
        Rectangle peri
      </Label>
      <Kebab x={320} y={232} />
      <PageIcon x={164} y={279} />
      <Label x={186} y={286} size={18} fill={C.text2}>
        Radial waves
      </Label>
      <Kebab x={320} y={279} />
      <path d="M162 328 H174 M168 322 V334" {...icon} stroke={C.muted} strokeWidth={2} />
      <Label x={188} y={334} size={17} fill={C.muted}>
        New page
      </Label>
    </g>
  );
}

function PenToolbar() {
  return (
    <g>
      <Panel x={545} y={78} w={843} h={66} r={12} fill={C.void} stroke={C.line} />
      <path d="M582 100 L582 122 L588 117 L592 125 L596 123 L592 115 L599 115 Z" {...icon} strokeWidth={2} />
      <path d="M632 106 A12 8 0 1 1 640 116 L636 122" {...icon} strokeWidth={2} />
      <line x1={676} y1={96} x2={676} y2={126} stroke={C.line} strokeWidth={2} />
      <Pencil x={708} y={110} dot={C.text} />
      <Pencil x={762} y={110} dot={C.disk} />
      <Pencil x={818} y={110} dot={C.doppler} />
      <Pencil x={874} y={110} dot={C.text} />
      <Pencil x={928} y={110} dot={C.amber} />
      <path d="M983 100 V122 M972 111 H994" {...icon} strokeWidth={2} />
      <line x1={1016} y1={96} x2={1016} y2={126} stroke={C.line} strokeWidth={2} />
      <path d="M1040 116 L1050 104 L1060 112 L1052 122 H1044 Z" {...icon} strokeWidth={2} />
      <line x1={1082} y1={96} x2={1082} y2={126} stroke={C.line} strokeWidth={2} />
      <rect x={1104} y={101} width={20} height={20} rx={4} {...icon} strokeWidth={2} />
      <path d="M1170 98 V124 M1164 104 L1170 98 L1176 104 M1164 118 L1170 124 L1176 118 M1160 111 H1180" {...icon} strokeWidth={2} />
      <path d="M1216 120 L1232 104 M1222 100 L1224 96 M1232 112 L1236 110" {...icon} strokeWidth={2} />
      <line x1={1215} y1={134} x2={1235} y2={134} stroke={C.bio} strokeWidth={2.4} />
      <path d="M1269 106 H1289 M1269 116 H1289" {...icon} strokeWidth={2} />
    </g>
  );
}

function HintCard({ o, dy, press }: { o: number; dy: number; press: number }) {
  if (o <= 0) return null;
  const x = 780;
  const y = 690 + dy;
  const button = (bx: number, w: number, text: string, active = 0) => (
    <g>
      <rect x={bx} y={y + 150} width={w} height={44} rx={8} fill={active ? C.elevated : C.surface} stroke={C.lineStrong} strokeWidth={1.6} />
      <Label x={bx + w / 2} y={y + 179} size={19} anchor="middle" fill={C.text}>
        {text}
      </Label>
    </g>
  );
  return (
    <g opacity={o}>
      <Panel x={x} y={y} w={540} h={238} r={12} fill={C.elevated} stroke={C.lineStrong} />
      <Label x={x + 22} y={y + 40} size={22} weight={600} fill={C.amber}>
        Take another look
      </Label>
      <Label x={x + 22} y={y + 76} size={21} mono>
        4x=26+6
      </Label>
      <Label x={x + 22} y={y + 120} size={20} fill={C.text2}>
        When 6 moves to the other side of =, its sign changes.
      </Label>
      {button(x + 22, 104, "Explain")}
      {button(x + 138, 112, "I'm right")}
      {button(x + 262, 92, "Close", press)}
      <Label x={x + 22} y={y + 222} size={14} mono fill={C.muted}>
        ALGEBRA · algebra · read offline
      </Label>
    </g>
  );
}

export function OpenDeriveDemo() {
  return (
    <DemoStage duration={16} still={9.8}>
      {(t) => {
        // Zoom on the working while the new line is checked.
        const z = 1 + 0.25 * (seg(t, 4.6, 5.6) - seg(t, 7.2, 8.2));
        const fx = 620;
        const fy = 690;

        // Wrong line: written, flagged, then erased once the hint is closed.
        const wrongO = 1 - seg(t, 12.2, 12.7);
        const underline = seg(t, 5.0, 5.8);
        const cross = seg(t, 5.6, 5.9);
        const card = seg(t, 8.9, 9.3) - seg(t, 12.0, 12.3);
        const fixO = 1 - seg(t, 15.3, 15.9);

        // Cursor path: glide in, write, step away; click ×; click Close; write the fix; leave.
        const first = W[0].pts[0];
        const fixStart = F[0].pts[0];
        let cx: number;
        let cy: number;
        let co = 1;
        let press = 0;
        if (t < 1.6) {
          const k = seg(t, 0.8, 1.6);
          [cx, cy] = [lerp(1180, first[0], k), lerp(880, first[1], k)];
          co = seg(t, 0.8, 1.1);
        } else if (t < 7.6) {
          const p = pen(WRITE_W, Math.min(t, 4.0));
          const k = seg(t, 4.0, 4.6);
          [cx, cy] = [lerp(p[0], p[0] + 120, k), lerp(p[1], p[1] + 90, k)];
          co = 1 - seg(t, 4.2, 4.6);
        } else if (t < 10.9) {
          const k = seg(t, 7.6, 8.6);
          [cx, cy] = [lerp(980, 754, k), lerp(880, 718, k)];
          co = seg(t, 7.6, 7.9);
          press = seg(t, 8.7, 8.8) - seg(t, 8.8, 8.95);
        } else if (t < 12.3) {
          const k = seg(t, 10.9, 11.7);
          [cx, cy] = [lerp(754, 1088, k), lerp(718, 868, k)];
          press = seg(t, 11.8, 11.9) - seg(t, 11.9, 12.05);
        } else if (t < 12.9) {
          const k = seg(t, 12.3, 12.9);
          [cx, cy] = [lerp(1088, fixStart[0], k), lerp(868, fixStart[1], k)];
        } else {
          const p = pen(WRITE_F, Math.min(t, 14.3));
          const k = seg(t, 14.3, 15.0);
          [cx, cy] = [lerp(p[0], p[0] + 140, k), lerp(p[1], p[1] + 100, k)];
          co = 1 - seg(t, 14.5, 15.0);
        }
        const closePress = seg(t, 11.8, 11.9) - seg(t, 11.9, 12.05);

        const capW = seg(t, 0.8, 1.1) - seg(t, 4.4, 4.7);
        const capC = seg(t, 5.0, 5.3) - seg(t, 7.4, 7.7);
        const capH = seg(t, 8.9, 9.2) - seg(t, 11.2, 11.5);
        const capF = seg(t, 12.3, 12.6) - seg(t, 15.2, 15.5);

        return (
          <Frame label="OpenDerive demo: a handwritten algebra step is flagged with a hint, then corrected and ticked">
            <g transform={`translate(${fx * (1 - z)} ${fy * (1 - z)}) scale(${z})`}>
              <TopBar />
              <Sidebar />
              <PenToolbar />

              <Label x={512} y={202} size={32}>
                6
              </Label>
              <Label x={547} y={202} size={32}>
                A rectangle has perimeter 26 cm.
              </Label>
              <Label x={543} y={246} size={32}>
                Find the value of x.
              </Label>
              <Label x={826} y={324} size={26} anchor="middle" fill={C.text2}>
                (x + 3) cm
              </Label>
              <rect x={699} y={344} width={289} height={122} fill="none" stroke={C.text} strokeWidth={2.4} />
              <Label x={1005} y={416} size={26} fill={C.text2}>
                x cm
              </Label>

              <Ink strokes={L1.map((s) => ({ s, p: 1 }))} />
              <Tick x={902} y={548} p={1} />
              <Ink strokes={L2.map((s) => ({ s, p: 1 }))} />
              <Tick x={748} y={630} p={1} />

              <g opacity={wrongO}>
                <Ink strokes={WRITE_W.map(({ s, start, end }) => ({ s, p: lin(t, start, end) }))} />
                <path d="M496 766 L740 766" stroke={C.amber} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - underline} />
                <path d="M746 708 L758 720 M758 708 L746 720" stroke={C.amber} strokeWidth={3} strokeLinecap="round" opacity={cross} />
              </g>
              <g opacity={fixO}>
                <Ink strokes={WRITE_F.map(({ s, start, end }) => ({ s, p: lin(t, start, end) }))} />
                <Tick x={680} y={710} p={seg(t, 14.4, 14.8)} />
              </g>

              <rect x={361} y={890} width={72} height={36} rx={18} fill={C.surface} stroke={C.line} strokeWidth={2} />
              <Label x={397} y={914} size={16} anchor="middle" fill={C.text2}>
                100%
              </Label>

              <HintCard o={card} dy={lerp(10, 0, seg(t, 8.9, 9.3))} press={closePress} />
            </g>

            <Caption text="Write each step by hand" o={capW} />
            <Caption text="Each line checked against the last" o={capC} />
            <Caption text="A hint, not the answer" o={capH} />
            <Caption text="Fix it, and it's ticked" o={capF} />

            {co > 0 && <Cursor x={cx} y={cy} press={press} o={co} />}
          </Frame>
        );
      }}
    </DemoStage>
  );
}
