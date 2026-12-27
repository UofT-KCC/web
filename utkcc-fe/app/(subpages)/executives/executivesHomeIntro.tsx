import PageIntro from '@/components/pageIntro';
import MenuBar from '@/components/menubar';
import { getDeptExecCells, getExecutives } from './executiveCards';
import {
  deptDescriptions,
  deptList,
  shortLabels,
} from '@/data/executives-data';
import { KCC_TH_NOW } from '@/data/change-annually-data';
import { MenuSelectionProvider } from '@/components/menuSelectionContext';
import ExecutiveDeptDescription from './executiveDeptDescription';

// The homepage's executives section: one department at a time, picked from
// the tabs. The /executives page lists every department instead.
export default function ExecutivesHomeIntro() {
  const deptContent = Object.fromEntries(
    deptList.map((deptName: string) => [
      deptName,
      getDeptExecCells(getExecutives()[deptName]),
    ]),
  );

  return (
    <MenuSelectionProvider defaultLabel={deptList[0]}>
      <PageIntro
        pageName="executives"
        pageSlogan={
          <div>
            <div className="break-keep text-2xl font-bold leading-tight text-black md:text-5xl lg:text-intro">
              UTKCC {KCC_TH_NOW}기{' '}
              <span className="text-kcc-theme">임원진</span>
            </div>
          </div>
        }
        pageExp={
          <ExecutiveDeptDescription
            defaultLabel={deptList[0]}
            descriptions={deptDescriptions}
          />
        }
      >
        <MenuBar
          defaultLabel={deptList[0]}
          columnNumber={2}
          data={deptContent}
          labels={shortLabels}
        />
      </PageIntro>
    </MenuSelectionProvider>
  );
}
