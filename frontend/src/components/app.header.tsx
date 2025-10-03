import Link from 'next/link';

const Header = () => {
    return (
        //     <div className="p-6">
        //         <h1 className="text-4xl font-bold ">
        //             
        //         </h1><Link href={"/"}>Home page</Link>
        //     </div>
        // );
        <div className="p-6">
            <div className="fixed top-0 right-0 left-0 text-4xl font-bold" >
                <Link href={"/"}>Home page</Link>
            </div>
        </div >
    );
};

export default Header;